package com.tourist.safety.repository;

import com.tourist.safety.entity.ScamAlertEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScamAlertRepository extends JpaRepository<ScamAlertEntity, String> {
    List<ScamAlertEntity> findByCityId(String cityId);
}
