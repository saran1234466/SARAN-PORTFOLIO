package com.saran.portfolio;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class ContactController {
  private static final Logger logger = LoggerFactory.getLogger(ContactController.class);
  private final ContactRepository repo;
  private final ContactEmailService emailService;
  public ContactController(ContactRepository repo, ContactEmailService emailService){
    this.repo = repo;
    this.emailService = emailService;
  }
  @PostMapping("/contact")
  public ResponseEntity<Map<String,String>> send(@Valid @RequestBody ContactMessage m){
    if (!emailService.isConfigured()) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
        "message","Email service is not configured. Set MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD, and CONTACT_TO for the backend."
      ));
    }
    try {
      repo.save(m);
    } catch (DataAccessException e) {
      logger.error("Could not save contact message to MongoDB", e);
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
        "message","The contact database is unavailable. Check that MongoDB is running, then try again."
      ));
    }
    try {
      emailService.send(m);
      return ResponseEntity.ok(Map.of("status","sent"));
    } catch (MailAuthenticationException e) {
      logger.error("SMTP authentication failed; verify MAIL_USERNAME and MAIL_PASSWORD", e);
      return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
        "message","SMTP authentication was rejected. Verify MAIL_USERNAME and MAIL_PASSWORD. For Gmail, use a Google App Password (with 2-Step Verification enabled), not your normal account password."
      ));
    } catch (MailException e) {
      logger.error("Could not deliver contact email", e);
      return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
        "message","Email delivery failed. Your message was saved. Check the backend log for the SMTP response, and verify your provider's host, port, TLS mode, recipient, and sender authorization."
      ));
    }
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<Map<String,String>> invalidMessage(){
    return ResponseEntity.badRequest().body(Map.of(
      "message","Enter a valid name and email address, and keep your message under 2,000 characters."
    ));
  }
}
