package com.tourist.safety.service;

import com.tourist.safety.dto.FeedbackRequest;
import com.tourist.safety.entity.FeedbackEntity;
import com.tourist.safety.repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class FeedbackService {

    @Autowired
    private FeedbackRepository feedbackRepository;

    public List<FeedbackEntity> getFeedbacksByCity(String cityId) {
        if (cityId != null && !cityId.trim().isEmpty()) {
            return feedbackRepository.findByCityIdOrderByCreatedAtDesc(cityId);
        }
        return feedbackRepository.findAllByOrderByCreatedAtDesc();
    }

    public FeedbackEntity createFeedback(FeedbackRequest request) {
        FeedbackEntity feedback = new FeedbackEntity();
        feedback.setId("fb-" + UUID.randomUUID().toString().substring(0, 8));
        feedback.setCityId(request.getCityId() != null ? request.getCityId() : "rome");
        feedback.setCityName(request.getCityName() != null ? request.getCityName() : "Rome");
        feedback.setPlaceOrServiceName(request.getPlaceOrServiceName());
        feedback.setCategory(request.getCategory());
        feedback.setExperienceType(request.getExperienceType());
        feedback.setStarRating(request.getStarRating() != null ? request.getStarRating() : 5);
        feedback.setSafetyRating(request.getSafetyRating() != null ? request.getSafetyRating() : 5);
        feedback.setCurrency(request.getCurrency() != null ? request.getCurrency() : "EUR (€)");

        double genuine = request.getGenuineFairPrice() != null ? request.getGenuineFairPrice() : 0.0;
        double actual = request.getActualPriceCharged() != null ? request.getActualPriceCharged() : 0.0;
        double overpaid = Math.max(0, actual - genuine);
        double overchargePct = genuine > 0 ? ((actual - genuine) / genuine) * 100 : 0.0;
        boolean isRipoff = overchargePct > 25.0;

        feedback.setGenuineFairPrice(genuine);
        feedback.setActualPriceCharged(actual);
        feedback.setOverpaidAmount(overpaid);
        feedback.setOverchargePercentage(overchargePct);
        feedback.setIsRipoff(isRipoff);

        feedback.setUserName(request.getUserName() != null ? request.getUserName() : "Verified Explorer");
        feedback.setUserCountry(request.getUserCountry() != null ? request.getUserCountry() : "International");
        feedback.setIncidentTimeWindow(request.getIncidentTimeWindow() != null ? request.getIncidentTimeWindow() : "Daylight");
        feedback.setComment(request.getComment());
        feedback.setAdviceToTourists(request.getAdviceToTourists() != null ? request.getAdviceToTourists() : "Stay vigilant");
        feedback.setLat(request.getLat());
        feedback.setLng(request.getLng());
        feedback.setLocationAddress(request.getLocationAddress());
        feedback.setCreatedAt(Instant.now().toString());
        feedback.setUpvotes(1);
        feedback.setVerifiedTourist(true);

        return feedbackRepository.save(feedback);
    }

    public FeedbackEntity upvoteFeedback(String id) {
        FeedbackEntity feedback = feedbackRepository.findById(id).orElse(null);
        if (feedback != null) {
            feedback.setUpvotes((feedback.getUpvotes() != null ? feedback.getUpvotes() : 0) + 1);
            return feedbackRepository.save(feedback);
        }
        return null;
    }
}
