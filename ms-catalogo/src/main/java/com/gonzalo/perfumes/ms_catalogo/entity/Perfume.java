package com.gonzalo.perfumes.ms_catalogo.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ElementCollection;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Perfume {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;
    private String name;
    private String brand;
    private String profile;
    private Double price;

    private String topNotes;
    private String heartNotes;
    private String baseNotes;
    private String occasions;
    
    @ElementCollection
    private List<String> seasons;
    
    private String projection;
    private String duration;
    private String gender;
    
    private Integer stock;
}