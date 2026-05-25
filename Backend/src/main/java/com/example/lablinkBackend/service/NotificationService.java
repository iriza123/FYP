package com.example.lablinkBackend.service;

import com.example.lablinkBackend.model.Notification;
import com.example.lablinkBackend.model.User;
import com.example.lablinkBackend.repository.NotificationRepository;
import com.example.lablinkBackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    @Transactional
    public void sendResultAvailableNotification(Long userId, String orderNumber) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Test Results Available");
        notification.setMessage("Your test results for order " + orderNumber + " are now available.");
        notification.setType(Notification.NotificationType.RESULT_AVAILABLE);
        notification.setChannel(Notification.NotificationChannel.ALL);
        notification.setIsSent(false);

        notificationRepository.save(notification);
        sendNotification(notification);
    }

    @Transactional
    public void sendTestScheduledNotification(Long userId, String orderNumber) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Test Scheduled");
        notification.setMessage("Your test order " + orderNumber + " has been scheduled.");
        notification.setType(Notification.NotificationType.TEST_SCHEDULED);
        notification.setChannel(Notification.NotificationChannel.ALL);
        notification.setIsSent(false);

        notificationRepository.save(notification);
        sendNotification(notification);
    }

    @Transactional
    public void sendAppointmentReminder(Long userId, LocalDateTime appointmentDate) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Appointment Reminder");
        notification.setMessage("You have an appointment scheduled for " + appointmentDate);
        notification.setType(Notification.NotificationType.APPOINTMENT_REMINDER);
        notification.setChannel(Notification.NotificationChannel.ALL);
        notification.setIsSent(false);

        notificationRepository.save(notification);
        sendNotification(notification);
    }

    private void sendNotification(Notification notification) {
        if (notification.getChannel() == Notification.NotificationChannel.EMAIL || 
            notification.getChannel() == Notification.NotificationChannel.ALL) {
            emailService.sendEmail(notification.getUser().getEmail(), notification.getTitle(), notification.getMessage());
        }

        notification.setIsSent(true);
        notification.setSentAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        notification.setIsRead(true);
        notification.setReadAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }
}
