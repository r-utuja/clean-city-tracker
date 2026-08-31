package com.cleancity.pune.service;

import com.cleancity.pune.dto.response.ImageAnalysisResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class ImageAnalysisService {
    private final RestTemplate restTemplate;
    private final String mlServiceUrl;
    private static final String UPLOAD_DIR = "uploads";

    public ImageAnalysisService(
            RestTemplate restTemplate,
            @Value("${cleancity.ml-service.url:http://localhost:5000}") String mlServiceUrl
    ) {
        this.restTemplate = restTemplate;
        this.mlServiceUrl = mlServiceUrl;
    }

    public String saveImage(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        Files.write(filePath, file.getBytes());
        return filename;
    }

    public ImageAnalysisResponse analyze(MultipartFile file) {
        try {
            byte[] fileBytes = file.getBytes();
            ByteArrayResource resource = new ByteArrayResource(fileBytes) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            };

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", resource);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<ImageAnalysisResponse> response = restTemplate.exchange(
                    mlServiceUrl + "/analyze",
                    HttpMethod.POST,
                    requestEntity,
                    ImageAnalysisResponse.class
            );

            return response.getBody();
        } catch (Exception e) {
            // ML service unavailable — return a neutral/unavailable result
            return new ImageAnalysisResponse(0, 0.0, "ML Service Unavailable", "unavailable", java.util.List.of());
        }
    }
}
