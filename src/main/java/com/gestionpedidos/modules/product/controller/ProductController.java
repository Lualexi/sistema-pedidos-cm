package com.gestionpedidos.modules.product.controller;

import com.gestionpedidos.modules.product.dto.ProductDTO;
import com.gestionpedidos.modules.product.model.InventoryMovement;
import com.gestionpedidos.modules.product.model.Product;
import com.gestionpedidos.modules.product.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping
    public ResponseEntity<ProductDTO> createProduct(@RequestBody ProductDTO dto) {
        Product savedProduct = productService.save(toEntity(dto));
        return new ResponseEntity<>(toDTO(savedProduct), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllProducts(@RequestParam(required = false) String search) {
        List<ProductDTO> list = productService.findAll(search).stream()
                .map(this::toDTO)
                .toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/movements")
    public ResponseEntity<List<InventoryMovement>> getMovements(@RequestParam(required = false) Long productId) {
        return ResponseEntity.ok(productService.findMovements(productId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(toDTO(productService.findById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable Long id, @RequestBody ProductDTO dto) {
        return ResponseEntity.ok(toDTO(productService.update(id, toEntity(dto))));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private Product toEntity(ProductDTO dto) {
        return Product.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .stock(dto.getStock())
                .category(dto.getCategory())
                .currency(dto.getCurrency())
                .minStock(dto.getMinStock())
                .unitVolumeM3(dto.getUnitVolumeM3())
                .unitWeightKg(dto.getUnitWeightKg())
                .build();
    }

    private ProductDTO toDTO(Product p) {
        return ProductDTO.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .price(p.getPrice())
                .stock(p.getStock())
                .category(p.getCategory())
                .currency(p.getCurrency())
                .minStock(p.getMinStock())
                .unitVolumeM3(p.getUnitVolumeM3())
                .unitWeightKg(p.getUnitWeightKg())
                .build();
    }
}