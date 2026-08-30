package com.tourist.safety.repository;

import com.tourist.safety.entity.RiskZoneEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RiskZoneRepository extends JpaRepository<RiskZoneEntity, String> {
    List<RiskZoneEntity> findByCityId(String cityId);
}
