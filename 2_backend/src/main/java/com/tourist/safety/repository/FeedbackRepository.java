package com.tourist.safety.repository;

import com.tourist.safety.entity.FeedbackEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<FeedbackEntity, String> {
    List<FeedbackEntity> findByCityIdOrderByCreatedAtDesc(String cityId);
    List<FeedbackEntity> findAllByOrderByCreatedAtDesc();
}
