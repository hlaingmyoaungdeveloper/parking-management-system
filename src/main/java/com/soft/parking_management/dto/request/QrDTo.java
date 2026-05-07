package com.soft.parking_management.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class QrDTo {
    @NotBlank(message = "QR code is required")
    private String qrCode;
}
