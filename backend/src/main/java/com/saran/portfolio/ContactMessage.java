package com.saran.portfolio;
import jakarta.validation.constraints.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
@Document("messages")
public class ContactMessage {
  @Id private String id;
  @NotBlank @Size(max=100) private String name;
  @NotBlank @Email private String email;
  @NotBlank @Size(max=2000) private String message;
  private Instant createdAt = Instant.now();
  public String getId(){return id;} public String getName(){return name;} public void setName(String n){name=n;}
  public String getEmail(){return email;} public void setEmail(String e){email=e;}
  public String getMessage(){return message;} public void setMessage(String m){message=m;}
  public Instant getCreatedAt(){return createdAt;}
}
