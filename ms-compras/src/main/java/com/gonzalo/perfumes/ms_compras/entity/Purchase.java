package com.gonzalo.perfumes.ms_compras.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "purchases")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Purchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private UUID perfumeId; 

    @Transient
    private String perfumeName;

    @Transient
    private String userName;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Double totalPrice;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private String paymentMethod; 

    @Column(nullable = false, updatable = false)
    private LocalDateTime purchaseDate;

    @PrePersist 
    protected void onCreate() {
        this.purchaseDate = LocalDateTime.now();
        if (this.status == null || this.status.isEmpty()) {
            this.status = "EN PROCESO";
        }
    }
}