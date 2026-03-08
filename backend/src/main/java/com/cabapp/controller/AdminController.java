package com.cabapp.controller;

import com.cabapp.entity.User;
import com.cabapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final RideRepository rideRepository;
    private final PaymentRepository paymentRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalUsers = userRepository.count();
        long totalDrivers = driverRepository.count();
        long totalRides = rideRepository.count();
        long totalPayments = paymentRepository.count();
        double totalRevenue = paymentRepository.findAll().stream()
                .mapToDouble(p -> p.getAmount() * 0.2).sum(); // 20% platform cut

        return ResponseEntity.ok(Map.of(
            "totalUsers", totalUsers,
            "totalDrivers", totalDrivers,
            "totalRides", totalRides,
            "totalPayments", totalPayments,
            "totalRevenue", String.format("%.2f", totalRevenue)
        ));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll().stream().map(u -> Map.of(
            "id", u.getId(),
            "name", u.getName(),
            "email", u.getEmail(),
            "role", u.getRole(),
            "emailVerified", u.isEmailVerified(),
            "active", u.isActive()
        )).toList());
    }

    @GetMapping("/drivers")
    public ResponseEntity<?> getAllDrivers() {
        return ResponseEntity.ok(driverRepository.findAll().stream().map(d -> Map.of(
            "id", d.getId(),
            "name", d.getUser().getName(),
            "email", d.getUser().getEmail(),
            "vehicleType", d.getVehicleType() != null ? d.getVehicleType() : "Sedan",
            "available", d.isAvailable(),
            "totalRides", d.getTotalRides(),
            "ratingAvg", d.getRatingAvg(),
            "verified", d.isVerified()
        )).toList());
    }

    @GetMapping("/rides")
    public ResponseEntity<?> getAllRides() {
        return ResponseEntity.ok(rideRepository.findAllByOrderByCreatedAtDesc());
    }

    @PatchMapping("/users/{id}/suspend")
    public ResponseEntity<?> suspendUser(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            user.setActive(!user.isActive());
            userRepository.save(user);
            return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "active", user.isActive(),
                "message", user.isActive() ? "User activated" : "User suspended"
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/drivers/{id}/verify")
    public ResponseEntity<?> verifyDriver(@PathVariable Long id) {
        return driverRepository.findById(id).map(driver -> {
            driver.setVerified(!driver.isVerified());
            driverRepository.save(driver);
            return ResponseEntity.ok(Map.of(
                "id", driver.getId(),
                "verified", driver.isVerified()
            ));
        }).orElse(ResponseEntity.notFound().build());
    }
}
