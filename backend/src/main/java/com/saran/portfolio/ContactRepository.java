package com.saran.portfolio;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface ContactRepository extends MongoRepository<ContactMessage, String> {}
