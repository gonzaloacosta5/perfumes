package com.gonzalo.perfumes.ms_compras.controller;

import com.gonzalo.perfumes.ms_compras.dto.PurchaseResponseDTO;
import com.gonzalo.perfumes.ms_compras.entity.Purchase;
import com.gonzalo.perfumes.ms_compras.service.PurchaseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/purchases")
@CrossOrigin(origins = "http://localhost:5173") // Habilita CORS para el frontend específico
public class PurchaseController {
    // Inyección de dependencias
    private final PurchaseService purchaseService;

    public PurchaseController(PurchaseService purchaseService) {
        this.purchaseService = purchaseService;
    }

    // Endpoint para registrar una nueva compra
    @PostMapping 
    public ResponseEntity<Purchase> createPurchase(@RequestBody Purchase purchase) {
        Purchase savedPurchase = purchaseService.registerPurchase(purchase);
        return new ResponseEntity<>(savedPurchase, HttpStatus.CREATED);
    }

    // Historial de compras de un usuario específico
    @GetMapping("/my-orders/{userId}") 
    public ResponseEntity<List<Purchase>> getHistory(@PathVariable Long userId) {
        List<Purchase> history = purchaseService.getPurchaseHistoryByUserId(userId);
        return ResponseEntity.ok(history);
    }

    // Admin vea TODOS los pedidos
    @GetMapping("/admin/all-orders") 
    public ResponseEntity<List<PurchaseResponseDTO>> getAllOrdersAdmin() {
        List<PurchaseResponseDTO> allOrders = purchaseService.getAllPurchasesForAdmin();
        return ResponseEntity.ok(allOrders);
    }

    // Cambiar estado del pedido
    @PatchMapping("/{id}/status")
    public ResponseEntity<Purchase> updateStatusPatch(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return ResponseEntity.ok(purchaseService.updatePurchaseStatus(id, payload.get("status")));
    }

    // Endpoint para confirmar el pago de Mercado Pago
    @GetMapping("/payment/success")
    public ResponseEntity<String> handlePaymentSuccess(
            @RequestParam(value = "payment_id", required = false) String paymentId,
            @RequestParam(value = "external_reference", required = false) String externalReference) {
        
        if (externalReference != null && !externalReference.isEmpty()) {
            String[] purchaseIds = externalReference.split(",");
            for (String idStr : purchaseIds) {
                try {
                    Long id = Long.parseLong(idStr);
                    // Transición de estados: PENDIENTE_DE_PAGO -> PAGADO
                    purchaseService.updatePurchaseStatus(id, "PAGADO");
                } catch (NumberFormatException e) { }
            }
        }
        
        // Retornamos un mensaje (en un flujo final, esto redirigiría al frontend /mis-pedidos)
        return ResponseEntity.ok("Pago validado. Los pedidos han sido actualizados a estado PAGADO.");
    }
}