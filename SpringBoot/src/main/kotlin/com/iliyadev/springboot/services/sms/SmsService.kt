package com.iliyadev.springboot.services.sms

import org.springframework.stereotype.Service
import org.slf4j.LoggerFactory

@Service
class SmsService {
    private val logger = LoggerFactory.getLogger(SmsService::class.java)

    fun sendSms(phoneNumber: String, message: String): Boolean {
        // In a real app, this would call KavehNegar or similar API
        logger.info("Sending SMS to $phoneNumber: $message")
        return true
    }

    fun sendBroadcast(phoneNumbers: List<String>, message: String): Int {
        var count = 0
        phoneNumbers.forEach { 
            if (sendSms(it, message)) count++
        }
        return count
    }
}
