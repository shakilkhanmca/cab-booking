package com.cabapp.service;

import com.cabapp.entity.*;
import com.cabapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RideService {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PaymentRepository paymentRepository;
    private final EmailService emailService;
    private final SimpMessagingTemplate messagingTemplate;

    // Base fare per KM by vehicle type
    private static final Map<String, Double> FARE_PER_KM = Map.of(
        "Economy", 12.0,
        "Sedan", 15.0,
        "SUV", 20.0,
        "Auto", 8.0
    );

    public double calculateFare(double distanceKm, String vehicleType) {
        double ratePerKm = FARE_PER_KM.getOrDefault(vehicleType, 15.0);
        double baseFare = 50.0;
        return baseFare + (distanceKm * ratePerKm);
    }

    // Haversine distance formula
    public double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    public Ride bookRide(Long riderId, String pickupAddress, String dropAddress,
                         double pickupLat, double pickupLng, double dropLat, double dropLng,
                         String vehicleType) {
        User rider = userRepository.findById(riderId)
                .orElseThrow(() -> new RuntimeException("Rider not found"));

        double distanceKm = calculateDistance(pickupLat, pickupLng, dropLat, dropLng);
        double fare = calculateFare(distanceKm, vehicleType);

        Ride ride = Ride.builder()
                .rider(rider)
                .pickupAddress(pickupAddress)
                .dropAddress(dropAddress)
                .pickupLat(pickupLat)
                .pickupLng(pickupLng)
                .dropLat(dropLat)
                .dropLng(dropLng)
                .distanceKm(distanceKm)
                .estimatedFare(fare)
                .vehicleType(vehicleType)
                .status(Ride.RideStatus.REQUESTED)
                .build();

        ride = rideRepository.save(ride);

        // Notify available drivers via WebSocket
        messagingTemplate.convertAndSend("/topic/ride-requests", Map.of(
            "type", "NEW_RIDE_REQUEST",
            "rideId", ride.getId(),
            "pickup", pickupAddress,
            "drop", dropAddress,
            "fare", fare,
            "distance", distanceKm,
            "vehicleType", vehicleType
        ));

        // Send email confirmation (async, won't block)
        emailService.sendRideConfirmation(rider.getEmail(), rider.getName(),
                ride.getId(), pickupAddress, dropAddress);

        return ride;
    }

    public Ride acceptRide(Long rideId, Long driverId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (ride.getStatus() != Ride.RideStatus.REQUESTED) {
            throw new RuntimeException("Ride is no longer available");
        }

        ride.setDriver(driver);
        ride.setStatus(Ride.RideStatus.ACCEPTED);
        ride.setAcceptedAt(LocalDateTime.now());
        driver.setAvailable(false);
        driverRepository.save(driver);
        ride = rideRepository.save(ride);

        // Notify rider about accepted ride
        messagingTemplate.convertAndSend("/topic/ride/" + rideId, Map.of(
            "type", "RIDE_ACCEPTED",
            "rideId", rideId,
            "driverName", driver.getUser().getName(),
            "driverPhone", driver.getUser().getPhone(),
            "vehicleNumber", driver.getVehicleNumber() != null ? driver.getVehicleNumber() : "DL 01 AB 1234",
            "driverLat", driver.getCurrentLat(),
            "driverLng", driver.getCurrentLng()
        ));

        return ride;
    }

    public Ride updateRideStatus(Long rideId, String status) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
        Ride.RideStatus newStatus = Ride.RideStatus.valueOf(status);
        ride.setStatus(newStatus);

        if (newStatus == Ride.RideStatus.STARTED) {
            ride.setStartedAt(LocalDateTime.now());
        } else if (newStatus == Ride.RideStatus.COMPLETED) {
            ride.setCompletedAt(LocalDateTime.now());
            ride.setFinalFare(ride.getEstimatedFare());
            if (ride.getDriver() != null) {
                Driver driver = ride.getDriver();
                driver.setAvailable(true);
                driver.setTotalRides(driver.getTotalRides() + 1);
                driver.setTotalEarnings(driver.getTotalEarnings() + ride.getEstimatedFare() * 0.8);
                driverRepository.save(driver);
            }
        }

        ride = rideRepository.save(ride);

        messagingTemplate.convertAndSend("/topic/ride/" + rideId, Map.of(
            "type", "STATUS_UPDATE",
            "rideId", rideId,
            "status", status
        ));

        return ride;
    }

    public List<Ride> getDriverActiveRequests() {
        return rideRepository.findByStatusOrderByCreatedAtDesc(Ride.RideStatus.REQUESTED);
    }

    public List<Ride> getRiderHistory(Long riderId) {
        return rideRepository.findByRiderIdOrderByCreatedAtDesc(riderId);
    }

    public List<Ride> getDriverHistory(Long driverId) {
        return rideRepository.findByDriverIdOrderByCreatedAtDesc(driverId);
    }
}
