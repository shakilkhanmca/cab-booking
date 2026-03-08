package com.cabapp.repository;

import com.cabapp.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByUserId(Long userId);

    @Query("SELECT d FROM Driver d WHERE d.available = true")
    List<Driver> findAvailableDrivers();

    // Simple distance-based query (in production use PostGIS)
    @Query("SELECT d FROM Driver d WHERE d.available = true AND " +
           "ABS(d.currentLat - :lat) < 0.1 AND ABS(d.currentLng - :lng) < 0.1")
    List<Driver> findNearbyDrivers(Double lat, Double lng);
}
