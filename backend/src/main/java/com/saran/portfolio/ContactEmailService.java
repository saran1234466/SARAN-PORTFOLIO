package com.saran.portfolio;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class ContactEmailService {
  private final JavaMailSender mailSender;
  private final String host;
  private final String username;
  private final String password;
  private final String from;
  private final String to;

  public ContactEmailService(
      JavaMailSender mailSender,
      @Value("${spring.mail.host:}") String host,
      @Value("${spring.mail.username:}") String username,
      @Value("${spring.mail.password:}") String password,
      @Value("${contact.mail.from:}") String from,
      @Value("${contact.mail.to:}") String to) {
    this.mailSender = mailSender;
    this.host = host;
    this.username = username;
    this.password = password;
    this.from = from;
    this.to = to;
  }

  public boolean isConfigured() {
    return !host.isBlank() && !username.isBlank() && !password.isBlank()
        && !from.isBlank() && !to.isBlank();
  }

  public void send(ContactMessage contact) {
    SimpleMailMessage email = new SimpleMailMessage();
    email.setFrom(from);
    email.setTo(to);
    email.setReplyTo(contact.getEmail());
    email.setSubject("Portfolio contact form message");
    email.setText("Name: " + contact.getName()
        + "\nEmail: " + contact.getEmail()
        + "\n\n" + contact.getMessage());
    mailSender.send(email);
  }
}
