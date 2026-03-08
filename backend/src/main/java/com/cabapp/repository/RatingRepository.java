package com.cabapp.repository;

import com.cabapp.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByDriverId(Long driverId);

    @Query("SELECT AVG(r.stars) FROM Rating r WHERE r.driver.id = :driverId")
    Double findAverageRatingByDriver(Long driverId);
}
