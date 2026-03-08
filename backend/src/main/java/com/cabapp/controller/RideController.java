package com.cabapp.controller;

import com.cabapp.entity.Ride;
import com.cabapp.repository.UserRepository;
import com.cabapp.service.RideService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/rides")
@RequiredArgsConstructor
public class RideController {

    private final RideService rideService;
    private final UserRepository userRepository;

    @PostMapping("/fare-estimate")
    public ResponseEntity<?> fareEstimate(@RequestBody Map<String, Object> body) {
        double pickupLat = Double.parseDouble(body.get("pickupLat").toString());
        double pickupLng = Double.parseDouble(body.get("pickupLng").toString());
        double dropLat = Double.parseDouble(body.get("dropLat").toString());
        double dropLng = Double.parseDouble(body.get("dropLng").toString());
        String vehicleType = body.getOrDefault("vehicleType", "Sedan").toString();

        double distance = rideService.calculateDistance(pickupLat, pickupLng, dropLat, dropLng);
        return ResponseEntity.ok(Map.of(
            "distanceKm", String.format("%.2f", distance),
            "economyFare", String.format("%.2f", rideService.calculateFare(distance, "Economy")),
            "sedanFare", String.format("%.2f", rideService.calculateFare(distance, "Sedan")),
            "suvFare", String.format("%.2f", rideService.calculateFare(distance, "SUV")),
            "autoFare", String.format("%.2f", rideService.calculateFare(distance, "Auto"))
        ));
    }

    @PostMapping("/book")
    public ResponseEntity<?> bookRide(@RequestBody Map<String, Object> body,
                                      @AuthenticationPrincipal UserDetails userDetails) {
        try {
            var user = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Ride ride = rideService.bookRide(
                user.getId(),
                body.get("pickupAddress").toString(),
                body.get("dropAddress").toString(),
                Double.parseDouble(body.get("pickupLat").toString()),
                Double.parseDouble(body.get("pickupLng").toString()),
                Double.parseDouble(body.get("dropLat").toString()),
                Double.parseDouble(body.get("dropLng").toString()),
                body.getOrDefault("vehicleType", "Sedan").toString()
            );

            return ResponseEntity.ok(Map.of(
                "rideId", ride.getId(),
                "status", ride.getStatus(),
                "estimatedFare", ride.getEstimatedFare(),
                "distanceKm", ride.getDistanceKm(),
                "message", "Ride booked! Searching for driver..."
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRide(@PathVariable Long id) {
        return rideService.getRiderHistory(id).stream().findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/my")
    public ResponseEntity<?> myRides(@AuthenticationPrincipal UserDetails userDetails) {
        var user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(rideService.getRiderHistory(user.getId()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            Ride ride = rideService.updateRideStatus(id, body.get("status"));
            return ResponseEntity.ok(Map.of("status", ride.getStatus(), "rideId", ride.getId()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
