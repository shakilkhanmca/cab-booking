package com.cabapp.config;

import com.cabapp.entity.*;
import com.cabapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) return; // Already seeded

        // Create Admin
        User admin = userRepository.save(User.builder()
            .name("Admin User").email("admin@cabapp.com")
            .password(passwordEncoder.encode("admin123"))
            .phone("9000000000").role(User.Role.ADMIN)
            .emailVerified(true).active(true).build());

        // Create Demo Riders
        User rider1 = userRepository.save(User.builder()
            .name("Rahul Sharma").email("rider@cabapp.com")
            .password(passwordEncoder.encode("rider123"))
            .phone("9111111111").role(User.Role.RIDER)
            .emailVerified(true).active(true).build());

        User rider2 = userRepository.save(User.builder()
            .name("Priya Patel").email("priya@cabapp.com")
            .password(passwordEncoder.encode("rider123"))
            .phone("9222222222").role(User.Role.RIDER)
            .emailVerified(true).active(true).build());

        // Create Demo Drivers
        User driverUser1 = userRepository.save(User.builder()
            .name("Amit Kumar").email("driver@cabapp.com")
            .password(passwordEncoder.encode("driver123"))
            .phone("9333333333").role(User.Role.DRIVER)
            .emailVerified(true).active(true).build());

        driverRepository.save(Driver.builder()
            .user(driverUser1).vehicleType("Sedan")
            .vehicleNumber("DL 01 AB 1234").licenseNumber("DL-123456")
            .available(true).currentLat(28.6139).currentLng(77.2090)
            .ratingAvg(4.7).totalRides(142).totalEarnings(58000.0)
            .verified(true).build());

        User driverUser2 = userRepository.save(User.builder()
            .name("Suresh Verma").email("driver2@cabapp.com")
            .password(passwordEncoder.encode("driver123"))
            .phone("9444444444").role(User.Role.DRIVER)
            .emailVerified(true).active(true).build());

        driverRepository.save(Driver.builder()
            .user(driverUser2).vehicleType("SUV")
            .vehicleNumber("MH 02 CD 5678").licenseNumber("MH-789012")
            .available(true).currentLat(28.6200).currentLng(77.2150)
            .ratingAvg(4.5).totalRides(89).totalEarnings(42000.0)
            .verified(true).build());

        User driverUser3 = userRepository.save(User.builder()
            .name("Ravi Gupta").email("driver3@cabapp.com")
            .password(passwordEncoder.encode("driver123"))
            .phone("9555555555").role(User.Role.DRIVER)
            .emailVerified(true).active(true).build());

        driverRepository.save(Driver.builder()
            .user(driverUser3).vehicleType("Economy")
            .vehicleNumber("UP 32 EF 9012").licenseNumber("UP-345678")
            .available(false).currentLat(28.6300).currentLng(77.2200)
            .ratingAvg(4.2).totalRides(56).totalEarnings(28000.0)
            .verified(true).build());

        System.out.println("\n=============================================================");
        System.out.println("  🚖 CabRush Demo Data Initialized!");
        System.out.println("=============================================================");
        System.out.println("  Admin:  admin@cabapp.com   / admin123");
        System.out.println("  Rider:  rider@cabapp.com   / rider123");
        System.out.println("  Driver: driver@cabapp.com  / driver123");
        System.out.println("  H2 Console: http://localhost:8080/h2-console");
        System.out.println("=============================================================\n");
    }
}
