package com.cleancity.pune.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "locations")
public class Location {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private double latitude;
    private double longitude;

    @Column(unique = true)
    private String graphNodeKey;

    @ManyToOne(optional = false)
    @JoinColumn(name = "ward_id")
    private Ward ward;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }
    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }
    public String getGraphNodeKey() { return graphNodeKey; }
    public void setGraphNodeKey(String graphNodeKey) { this.graphNodeKey = graphNodeKey; }
    public Ward getWard() { return ward; }
    public void setWard(Ward ward) { this.ward = ward; }
}
