package com.gonzalo.perfumes.ms_compras.dto;

import com.gonzalo.perfumes.ms_compras.entity.EstadoPedido;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class PurchaseResponseDTO {
    private Long id;
    private Long userId;
    private String userName; // Hidratado desde ms-usuarios
    private UUID perfumeId;
    private String perfumeName; // Hidratado desde ms-catalogo
    private Integer quantity;
    private BigDecimal totalPrice;
    private EstadoPedido status;
    private String paymentMethod;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime purchaseDate;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public UUID getPerfumeId() { return perfumeId; }
    public void setPerfumeId(UUID perfumeId) { this.perfumeId = perfumeId; }

    public String getPerfumeName() { return perfumeName; }
    public void setPerfumeName(String perfumeName) { this.perfumeName = perfumeName; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }

    public EstadoPedido getStatus() { return status; }
    public void setStatus(EstadoPedido status) { this.status = status; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public LocalDateTime getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(LocalDateTime purchaseDate) { this.purchaseDate = purchaseDate; }
}