package com.tourist.safety.dto;

import com.tourist.safety.entity.UserEntity;

public class AuthResponse {
    private boolean success;
    private String token;
    private UserEntity user;
    private String message;

    public AuthResponse() {}

    public AuthResponse(boolean success, String token, UserEntity user, String message) {
        this.success = success;
        this.token = token;
        this.user = user;
        this.message = message;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UserEntity getUser() { return user; }
    public void setUser(UserEntity user) { this.user = user; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
