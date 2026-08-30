package com.tourist.safety.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "emergency_services")
public class EmergencyServiceEntity {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "city_id", nullable = false)
    @JsonIgnore
    private CityEntity city;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String type;

    @Column(nullable = false)
    private String address;

    @Column(name = "local_address")
    private String localAddress;

    @Column(nullable = false)
    private String phone;

    @Column(name = "distance_km", nullable = false)
    private Double distanceKm = 0.0;

    @Column(name = "is_24h", nullable = false)
    private Boolean is24h = true;

    @Column(nullable = false)
    private Double lat;

    @Column(nullable = false)
    private Double lng;

    public EmergencyServiceEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public CityEntity getCity() { return city; }
    public void setCity(CityEntity city) { this.city = city; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getLocalAddress() { return localAddress; }
    public void setLocalAddress(String localAddress) { this.localAddress = localAddress; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }

    public Boolean getIs24h() { return is24h; }
    public void setIs24h(Boolean is24h) { this.is24h = is24h; }

    public Double getLat() { return lat; }
    public void setLat(Double lat) { this.lat = lat; }

    public Double getLng() { return lng; }
    public void setLng(Double lng) { this.lng = lng; }
}
