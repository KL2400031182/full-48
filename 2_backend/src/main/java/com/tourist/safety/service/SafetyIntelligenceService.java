package com.tourist.safety.service;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SafetyIntelligenceService {

    public Map<String, Object> analyzeSafety(Map<String, Object> requestBody) {
        String destination = (String) requestBody.getOrDefault("destination", "Tourist Area");
        String city = (String) requestBody.getOrDefault("city", "Rome");

        Map<String, Object> response = new HashMap<>();
        response.put("city", city);
        response.put("destination", destination);
        response.put("safetyScore", 85);
        response.put("ratingLabel", "Safe & Verified Commercial Zone");
        response.put("summary", "The perimeter around " + destination + " in " + city + " has high municipal CCTV coverage, frequent police patrols, and active street commercial presence.");
        response.put("keyHazards", List.of(
            "Opportunistic pocket-snatching near ticket queues",
            "Unofficial taxi drivers loitering outside main entrance",
            "Overpriced dining establishments without visible tariffs"
        ));

        List<Map<String, String>> scams = new ArrayList<>();
        Map<String, String> scam1 = new HashMap<>();
        scam1.put("name", "Fake Skip-the-Line Ticket Tout");
        scam1.put("description", "Unofficial hawkers offering double-priced instant entry passes.");
        scam1.put("countermeasure", "Purchase passes directly from official municipal websites or authorized kiosks.");
        scams.add(scam1);

        Map<String, String> scam2 = new HashMap<>();
        scam2.put("name", "Rose & Bracelet Forcing Technique");
        scam2.put("description", "Sellers tying string onto fingers unprompted then demanding €20 cash.");
        scam2.put("countermeasure", "Keep hands in pockets, state a firm 'No' and walk away.");
        scams.add(scam2);

        response.put("activeScams", scams);
        response.put("saferRouteAdvice", "Walk along brightly lit main boulevards. Avoid dark alleyways after 10 PM.");
        response.put("emergencyTips", "Keep local emergency numbers saved: Police 113 / 112.");

        return response;
    }

    public Map<String, Object> priceCheck(Map<String, Object> requestBody) {
        String item = (String) requestBody.getOrDefault("serviceOrItem", "Standard Taxi Trip / Dining");
        String city = (String) requestBody.getOrDefault("city", "Rome");
        Object quotedObj = requestBody.get("quotedPrice");

        double quoted = quotedObj != null ? Double.parseDouble(quotedObj.toString()) : 35.0;
        double fairMin = 10.0;
        double fairMax = 18.0;
        double averageFair = 14.0;
        double overchargeAmt = Math.max(0, quoted - averageFair);
        double overchargePct = ((quoted - averageFair) / averageFair) * 100.0;

        String eval = quoted > 25 ? "severe_ripoff" : (quoted > 18 ? "slight_premium" : "fair");

        Map<String, Object> res = new HashMap<>();
        res.put("serviceOrItem", item);
        res.put("city", city);
        res.put("currency", "EUR (€)");
        res.put("genuineEstimatedPriceMin", fairMin);
        res.put("genuineEstimatedPriceMax", fairMax);
        res.put("averageFairPrice", averageFair);
        res.put("officialRegulationNote", "Municipal tariff regulations cap standard rides within city limits.");
        res.put("quotedPrice", quoted);
        res.put("evaluation", eval);
        res.put("overchargeAmount", overchargeAmt);
        res.put("overchargePercentage", overchargePct);
        res.put("redFlags", List.of("Unregistered driver", "No working meter", "Cash only demand"));
        res.put("countermeasure", "Demand meter activation or use official hailing app.");

        return res;
    }

    public Map<String, Object> translateSafety(Map<String, Object> requestBody) {
        String phrase = (String) requestBody.getOrDefault("phrase", "Please turn on the taximeter");
        String targetLang = (String) requestBody.getOrDefault("targetLanguage", "Italian");

        Map<String, Object> res = new HashMap<>();
        res.put("originalText", phrase);
        res.put("targetLanguage", targetLang);
        res.put("targetLanguageCode", "it");
        res.put("translatedText", "Metta il tassametro, per favore!");
        res.put("romanization", "Met-ta eel tas-sa-me-tro, per fa-vo-re!");
        res.put("politeDriverCard", "🚗 DRIVER CARD: Per favore, accenda il tassametro prima di partire.");
        res.put("contextExplanation", "Universal legal safety phrasing recognized by municipal drivers.");
        res.put("audioPronunciationGuide", "Speak clearly with steady voice while showing your phone screen.");
        res.put("suggestedAction", "Show driver card on phone screen before entering vehicle.");

        return res;
    }

    public Map<String, Object> scamExplain(Map<String, Object> requestBody) {
        String scamTitle = (String) requestBody.getOrDefault("scamTitle", "Unofficial Taxi Gouging");

        Map<String, Object> res = new HashMap<>();
        res.put("scamTitle", scamTitle);
        res.put("severity", "HIGH");
        res.put("summary", "Unlicensed drivers target arrivals at transit hubs offering fake fixed rates.");
        res.put("redFlags", List.of("Approaching inside terminal", "Laminated generic badge", "Refuses meter"));
        res.put("immediateAction", "Walk directly to designated official taxi line outside.");
        res.put("localLawRights", "Law requires metered fares for all urban trips.");

        return res;
    }

    public Map<String, Object> synthesizeCommunityIntelligence(String cityId) {
        Map<String, Object> res = new HashMap<>();
        res.put("cityId", cityId != null ? cityId : "rome");
        res.put("cityName", "Rome");
        res.put("totalReports", 72);
        res.put("scamCount", 38);
        res.put("overchargeCount", 24);
        res.put("safeHavenCount", 10);
        res.put("avgOverchargePercent", 145.2);
        res.put("totalMoneySavedOrReported", 1850.0);
        res.put("summary", "Crowdsourced tourist data identifies Termini Station as high-risk for unofficial taxis, while Monti district remains a verified safe haven.");

        return res;
    }
}
