package com.hailsalon;

import com.hailsalon.entity.SalonService;
import com.hailsalon.repository.SalonServiceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class GuruDevHairSalonBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(GuruDevHairSalonBackendApplication.class, args);
	}

	@Bean
	public CommandLineRunner dataLoader(SalonServiceRepository repository) {
		return args -> {
			if (repository.count() == 0) {
				// Seed initial services if empty
				repository.save(new SalonService("Men's Haircut", 300.0, "30 mins", "Men"));
				repository.save(new SalonService("Beard Trim", 150.0, "15 mins", "Men"));
				repository.save(new SalonService("Women's Haircut", 800.0, "60 mins", "Women"));
				repository.save(new SalonService("Hair Coloring", 2500.0, "120 mins", "Women"));
			}

			// Add Groom Services under Men's branch if not present
			if (repository.findAll().stream().noneMatch(s -> "Groom Services".equalsIgnoreCase(s.getName()))) {
				// Remove old groom services if they exist to keep it clean
				repository.findAll().stream()
					.filter(s -> s.getName().toLowerCase().contains("groom") || s.getName().toLowerCase().contains("wedding"))
					.forEach(s -> repository.delete(s));
					
				repository.save(new SalonService("Groom Services", 1500.0, "90 mins", "Men"));
			}
		};
	}

}
