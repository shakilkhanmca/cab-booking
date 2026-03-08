package com.cabapp.controller;

import com.cabapp.entity.Driver;
import com.cabapp.entity.Ride;
import com.cabapp.repository.DriverRepository;
import com.cabapp.repository.UserRepository;
import com.cabapp.service.RideService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/driver")
@RequiredArgsConstructor
public class DriverController {

    private final DriverRepository driverRepository;
    private final UserRepository userRepository;
    private final RideService rideService;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        var user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Driver profile not found"));
        return ResponseEntity.ok(Map.of(
            "id", driver.getId(),
            "name", user.getName(),
            "email", user.getEmail(),
            "vehicleType", driver.getVehicleType() != null ? driver.getVehicleType() : "Sedan",
            "vehicleNumber", driver.getVehicleNumber() != null ? driver.getVehicleNumber() : "DL 01 AB 1234",
            "available", driver.isAvailable(),
            "ratingAvg", driver.getRatingAvg(),
            "totalRides", driver.getTotalRides(),
            "totalEarnings", driver.getTotalEarnings()
        ));
    }

    @PatchMapping("/availability")
    public ResponseEntity<?> toggleAvailability(@AuthenticationPrincipal UserDetails userDetails,
                                                 @RequestBody Map<String, Boolean> body) {
        var user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        driver.setAvailable(body.get("available"));
        driverRepository.save(driver);
        return ResponseEntity.ok(Map.of("available", driver.isAvailable()));
    }

    @PatchMapping("/location")
    public ResponseEntity<?> updateLocation(@AuthenticationPrincipal UserDetails userDetails,
                                             @RequestBody Map<String, Double> body) {
        var user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        driver.setCurrentLat(body.get("lat"));
        driver.setCurrentLng(body.get("lng"));
        driverRepository.save(driver);
        return ResponseEntity.ok(Map.of("lat", driver.getCurrentLat(), "lng", driver.getCurrentLng()));
    }

    @GetMapping("/requests")
    public ResponseEntity<?> getActiveRequests() {
        List<Ride> rides = rideService.getDriverActiveRequests();
        return ResponseEntity.ok(rides.stream().map(r -> Map.of(
            "rideId", r.getId(),
            "pickup", r.getPickupAddress(),
            "drop", r.getDropAddress(),
            "fare", r.getEstimatedFare(),
            "distance", r.getDistanceKm(),
            "vehicleType", r.getVehicleType() != null ? r.getVehicleType() : "Sedan",
            "riderName", r.getRider().getName(),
            "createdAt", r.getCreatedAt().toString()
        )).toList());
    }

    @PostMapping("/accept/{rideId}")
    public ResponseEntity<?> acceptRide(@PathVariable Long rideId,
                                         @AuthenticationPrincipal UserDetails userDetails) {
        try {
            var user = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            Driver driver = driverRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Driver not found"));
            Ride ride = rideService.acceptRide(rideId, driver.getId());
            return ResponseEntity.ok(Map.of(
                "rideId", ride.getId(),
                "status", ride.getStatus(),
                "pickup", ride.getPickupAddress(),
                "drop", ride.getDropAddress(),
                "fare", ride.getEstimatedFare()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> driverHistory(@AuthenticationPrincipal UserDetails userDetails) {
        var user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        return ResponseEntity.ok(rideService.getDriverHistory(driver.getId()));
    }
}
