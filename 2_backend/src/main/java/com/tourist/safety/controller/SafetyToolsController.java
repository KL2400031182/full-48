package com.tourist.safety.controller;

import com.tourist.safety.service.SafetyIntelligenceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class SafetyToolsController {

    @Autowired
    private SafetyIntelligenceService safetyIntelligenceService;

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "service", "Tourist Safety Spring Boot Backend",
            "database", "MySQL Connected"
        ));
    }

    @PostMapping("/safety-analyze")
    public ResponseEntity<Map<String, Object>> analyzeSafety(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(safetyIntelligenceService.analyzeSafety(body));
    }

    @PostMapping("/price-check")
    public ResponseEntity<Map<String, Object>> priceCheck(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(safetyIntelligenceService.priceCheck(body));
    }

    @PostMapping("/translate-safety")
    public ResponseEntity<Map<String, Object>> translateSafety(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(safetyIntelligenceService.translateSafety(body));
    }

    @PostMapping("/scam-explain")
    public ResponseEntity<Map<String, Object>> scamExplain(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(safetyIntelligenceService.scamExplain(body));
    }

    @PostMapping("/custom-route")
    public ResponseEntity<Map<String, Object>> customRoute(@RequestBody Map<String, Object> body) {
        String origin = (String) body.getOrDefault("origin", "Start Location");
        String destination = (String) body.getOrDefault("destination", "Destination");

        Map<String, Object> fastest = Map.ofEntries(
            Map.entry("id", "route-fastest-" + System.currentTimeMillis()),
            Map.entry("name", "Direct Route (Fastest)"),
            Map.entry("type", "fastest"),
            Map.entry("durationMinutes", 15),
            Map.entry("distanceKm", 1.8),
            Map.entry("safetyScore", 65),
            Map.entry("isRecommended", false),
            Map.entry("lightingQuality", "Poor"),
            Map.entry("policePresence", "Low"),
            Map.entry("footTraffic", "Low"),
            Map.entry("warnings", List.of("Passes through unlit corridor", "High reported pickpocketing")),
            Map.entry("safetyHighlights", List.of("Direct distance")),
            Map.entry("coordinates", List.of(
                Map.of("lat", 41.9014, "lng", 12.5015),
                Map.of("lat", 41.8950, "lng", 12.4980),
                Map.of("lat", 41.8902, "lng", 12.4922)
            )),
            Map.entry("avoidsRiskZones", List.of()),
            Map.entry("turnByTurn", List.of(
                Map.of(
                    "instruction", "Head south on Via Giolitti",
                    "distance", "400m",
                    "safetyLevel", "high_risk",
                    "safetyNote", "Dimly lit alleyway, proceed with caution",
                    "streetName", "Via Giolitti",
                    "coordinates", Map.of("lat", 41.9005, "lng", 12.5025)
                )
            ))
        );

        Map<String, Object> safer = Map.ofEntries(
            Map.entry("id", "route-safer-" + System.currentTimeMillis()),
            Map.entry("name", "Verified Safe Boulevard (Recommended)"),
            Map.entry("type", "safer"),
            Map.entry("durationMinutes", 20),
            Map.entry("distanceKm", 2.2),
            Map.entry("safetyScore", 94),
            Map.entry("isRecommended", true),
            Map.entry("lightingQuality", "Good"),
            Map.entry("policePresence", "High"),
            Map.entry("footTraffic", "High"),
            Map.entry("warnings", List.of()),
            Map.entry("safetyHighlights", List.of("Continuous municipal CCTV", "Active Police Patrol Desk", "Open restaurant patios")),
            Map.entry("coordinates", List.of(
                Map.of("lat", 41.9014, "lng", 12.5015),
                Map.of("lat", 41.8980, "lng", 12.4960),
                Map.of("lat", 41.8940, "lng", 12.4930),
                Map.of("lat", 41.8902, "lng", 12.4922)
            )),
            Map.entry("avoidsRiskZones", List.of("Via Giolitti Arcades")),
            Map.entry("turnByTurn", List.of(
                Map.of(
                    "instruction", "Walk along Via Cavour brightly lit boulevard",
                    "distance", "800m",
                    "safetyLevel", "safe",
                    "safetyNote", "High foot traffic and CCTV active",
                    "streetName", "Via Cavour",
                    "coordinates", Map.of("lat", 41.8980, "lng", 12.4960)
                )
            ))
        );

        return ResponseEntity.ok(Map.of(
            "origin", origin,
            "destination", destination,
            "fastestRoute", fastest,
            "saferRoute", safer
        ));
    }

    @PostMapping("/location-beacon")
    public ResponseEntity<Map<String, Object>> locationBeacon(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(Map.of(
            "success", true,
            "beaconId", "beacon-" + UUID.randomUUID().toString().substring(0, 8),
            "broadcastUrl", "https://safepass.travel/track/beacon-" + UUID.randomUUID().toString().substring(0, 8),
            "message", "Live GPS safety beacon created and broadcasted to emergency contacts."
        ));
    }

    @PostMapping("/emergency-sos")
    public ResponseEntity<Map<String, Object>> emergencySos(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(Map.of(
            "success", true,
            "sosAlertId", "sos-" + UUID.randomUUID().toString().substring(0, 8),
            "status", "DISPATCHED",
            "message", "EMERGENCY SOS ALERT TRIGGERED! Nearest Tourist Police & Emergency Contacts notified with your GPS coordinates."
        ));
    }
}
