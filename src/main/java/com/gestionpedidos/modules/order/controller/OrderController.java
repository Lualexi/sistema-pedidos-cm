package com.gestionpedidos.modules.order.controller;

import com.gestionpedidos.modules.order.dto.OrderDTO;
import com.gestionpedidos.modules.order.dto.OrderItemDTO;
import com.gestionpedidos.modules.order.model.Order;
import com.gestionpedidos.modules.order.model.OrderItem;
import com.gestionpedidos.modules.order.service.OrderService;
import com.gestionpedidos.modules.product.model.Product;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderDTO> createOrder(@RequestBody OrderDTO dto) {
        Order createdOrder = orderService.createOrder(toEntity(dto));
        return new ResponseEntity<>(toDTO(createdOrder), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<OrderDTO>> getAllOrders() {
        List<OrderDTO> list = orderService.findAll().stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDTO> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(toDTO(orderService.findById(id)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderDTO> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(toDTO(orderService.updateStatus(id, status)));
    }

    private Order toEntity(OrderDTO dto) {
        Order order = Order.builder()
                .id(dto.getId())
                .customerName(dto.getCustomerName())
                .date(dto.getDate())
                .total(dto.getTotal())
                .status(dto.getStatus())
                .orderType(dto.getOrderType())
                .destination(dto.getDestination())
                .shippingCost(dto.getShippingCost())
                .build();

        if (dto.getItems() != null) {
            for (OrderItemDTO itemDto : dto.getItems()) {
                Product product = null;
                if (itemDto.getProductId() != null) {
                    product = new Product();
                    product.setId(itemDto.getProductId());
                }
                OrderItem item = OrderItem.builder()
                        .id(itemDto.getId())
                        .product(product)
                        .quantity(itemDto.getQuantity())
                        .price(itemDto.getPrice())
                        .build();
                order.addItem(item);
            }
        }
        return order;
    }

    private OrderDTO toDTO(Order order) {
        List<OrderItemDTO> itemDtos = order.getItems() == null
                ? List.of()
                : order.getItems().stream()
                        .map(item -> OrderItemDTO.builder()
                                .id(item.getId())
                                .productId(item.getProduct() != null ? item.getProduct().getId() : null)
                                .productName(item.getProduct() != null ? item.getProduct().getName() : null)
                                .quantity(item.getQuantity())
                                .price(item.getPrice())
                                .build())
                        .toList();

        return OrderDTO.builder()
                .id(order.getId())
                .customerName(order.getCustomerName())
                .date(order.getDate())
                .total(order.getTotal())
                .status(order.getStatus())
                .orderType(order.getOrderType())
                .destination(order.getDestination())
                .shippingCost(order.getShippingCost())
                .items(itemDtos)
                .build();
    }
}