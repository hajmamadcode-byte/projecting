package com.serverbuilder.messenger;

public record ChatMessage(String id, String room, String username, String avatar, String text, String kind, long time) {}
