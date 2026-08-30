package com.tourist.safety.controller;

import com.tourist.safety.dto.FeedbackRequest;
import com.tourist.safety.entity.FeedbackEntity;
import com.tourist.safety.service.FeedbackService;
import com.tourist.safety.service.SafetyIntelligenceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class FeedbackController {

    @Autowired
    private FeedbackService feedbackService;

    @Autowired
    private SafetyIntelligenceService safetyIntelligenceService;

    @GetMapping("/feedbacks")
    public ResponseEntity<List<FeedbackEntity>> getFeedbacks(@RequestParam(required = false) String cityId) {
        return ResponseEntity.ok(feedbackService.getFeedbacksByCity(cityId));
    }

    @PostMapping("/feedbacks")
    public ResponseEntity<FeedbackEntity> createFeedback(@RequestBody FeedbackRequest request) {
        FeedbackEntity created = feedbackService.createFeedback(request);
        return ResponseEntity.ok(created);
    }

    @PostMapping("/feedbacks/{id}/upvote")
    public ResponseEntity<FeedbackEntity> upvoteFeedback(@PathVariable String id) {
        FeedbackEntity updated = feedbackService.upvoteFeedback(id);
        if (updated == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/community-intelligence")
    public ResponseEntity<Map<String, Object>> getCommunityIntelligence(@RequestParam(required = false) String cityId) {
        return ResponseEntity.ok(safetyIntelligenceService.synthesizeCommunityIntelligence(cityId));
    }

    @PostMapping("/community-intelligence/synthesize")
    public ResponseEntity<Map<String, Object>> synthesizeIntelligence(@RequestBody Map<String, Object> body) {
        String cityId = (String) body.get("cityId");
        return ResponseEntity.ok(safetyIntelligenceService.synthesizeCommunityIntelligence(cityId));
    }
}
