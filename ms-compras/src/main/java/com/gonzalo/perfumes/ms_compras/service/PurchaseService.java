package com.gonzalo.perfumes.ms_compras.service;

import com.gonzalo.perfumes.ms_compras.entity.Purchase;
import com.gonzalo.perfumes.ms_compras.repository.PurchaseRepository;
import com.gonzalo.perfumes.ms_compras.dto.PurchaseResponseDTO;
import com.gonzalo.perfumes.ms_compras.entity.EstadoPedido;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final RestTemplate restTemplate;

    public PurchaseService(PurchaseRepository purchaseRepository) {
        this.purchaseRepository = purchaseRepository;
        this.restTemplate = new RestTemplate();
    }

    public Purchase registerPurchase(Purchase purchase) {
        return purchaseRepository.save(purchase);
    }

    public List<Purchase> getPurchaseHistoryByUserId(Long userId) {
        List<Purchase> purchases = purchaseRepository.findByUserId(userId);
        purchases.forEach(purchase -> {
            try {
                String url = "http://ms-catalogo:8081/api/v1/perfumes/" + purchase.getPerfumeId();
                Map<?, ?> perfume = restTemplate.getForObject(url, Map.class);
                        
                String name = (perfume != null && perfume.get("name") != null) ? perfume.get("name").toString() : "Desconocido";
                purchase.setPerfumeName(name);
            } catch (Exception e) {
                purchase.setPerfumeName("Información no disponible");
            }
        });
        
        return purchases;
    }

    public List<PurchaseResponseDTO> getAllPurchasesForAdmin() {
        List<Purchase> purchases = purchaseRepository.findAll();
        
        return purchases.stream().map(purchase -> {
            PurchaseResponseDTO dto = new PurchaseResponseDTO();
            dto.setId(purchase.getId());
            dto.setUserId(purchase.getUserId());
            dto.setPerfumeId(purchase.getPerfumeId());
            dto.setQuantity(purchase.getQuantity());
            dto.setTotalPrice(BigDecimal.valueOf(purchase.getTotalPrice()));
            dto.setPaymentMethod(purchase.getPaymentMethod());
            dto.setPurchaseDate(purchase.getPurchaseDate());
            
            try {
                dto.setStatus(EstadoPedido.valueOf(purchase.getStatus().replace(" ", "_").toUpperCase()));
            } catch (Exception e) {
                dto.setStatus(EstadoPedido.EN_PROCESO);
            }

            try {
                String url = "http://ms-usuarios:8083/api/v1/users/" + purchase.getUserId();
                Map<?, ?> user = restTemplate.getForObject(url, Map.class);
                        
                String userName = (user != null && user.get("name") != null) ? user.get("name").toString() : "Desconocido";
                if (user != null && user.get("lastName") != null) {
                    userName += " " + user.get("lastName").toString();
                }
                dto.setUserName(userName);
            } catch (Exception e) {
                System.err.println("Error al buscar usuario " + purchase.getUserId() + ": " + e.getMessage());
                dto.setUserName("Información no disponible");
            }

            try {
                String urlPerfume = "http://ms-catalogo:8081/api/v1/perfumes/" + purchase.getPerfumeId();
                Map<?, ?> perfume = restTemplate.getForObject(urlPerfume, Map.class);
                        
                String name = (perfume != null && perfume.get("name") != null) ? perfume.get("name").toString() : "Desconocido";
                dto.setPerfumeName(name);
            } catch (Exception e) {
                System.err.println("Error al buscar perfume " + purchase.getPerfumeId() + ": " + e.getMessage());
                dto.setPerfumeName("Información no disponible");
            }
            return dto;
        }).collect(Collectors.toList());
    }

    public Purchase updatePurchaseStatus(Long id, String status) {
        Purchase purchase = purchaseRepository.findById(id).orElseThrow(() -> new RuntimeException("Pedido no encontrado"));
        purchase.setStatus(status);
        return purchaseRepository.save(purchase);
    }
}