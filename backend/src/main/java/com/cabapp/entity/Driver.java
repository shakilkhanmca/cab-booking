package com.cabapp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "drivers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String vehicleType;
    private String vehicleNumber;
    private String licenseNumber;

    @Column(name = "is_available")
    private boolean available = false;

    @Column(name = "current_lat")
    private Double currentLat;

    @Column(name = "current_lng")
    private Double currentLng;

    @Column(name = "rating_avg")
    private Double ratingAvg = 0.0;

    @Column(name = "total_rides")
    private int totalRides = 0;

    @Column(name = "total_earnings")
    private Double totalEarnings = 0.0;

    @Column(name = "is_verified")
    private boolean verified = false;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}
