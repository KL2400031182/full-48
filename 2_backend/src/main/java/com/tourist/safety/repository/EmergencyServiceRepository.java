package com.tourist.safety.repository;

import com.tourist.safety.entity.EmergencyServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmergencyServiceRepository extends JpaRepository<EmergencyServiceEntity, String> {
    List<EmergencyServiceEntity> findByCityId(String cityId);
}
