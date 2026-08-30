package com.tourist.safety.service;

import com.tourist.safety.entity.CityEntity;
import com.tourist.safety.repository.CityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CityService {

    @Autowired
    private CityRepository cityRepository;

    public List<CityEntity> getAllCities() {
        return cityRepository.findAll();
    }

    public CityEntity getCityById(String id) {
        return cityRepository.findById(id).orElse(null);
    }
}
