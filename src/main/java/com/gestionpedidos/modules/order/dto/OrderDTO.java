package com.gestionpedidos.modules.order.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDTO {
    private Long id;
    private String customerName;
    private LocalDateTime date;
    private BigDecimal total;
    private String status;
    private String orderType;
    private String destination;
    private BigDecimal shippingCost;
    @Builder.Default
    private List<OrderItemDTO> items = new ArrayList<>();
}