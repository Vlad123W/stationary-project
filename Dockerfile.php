# PHP Dockerfile
FROM php:8.2-apache

# Enable required extensions
RUN docker-php-ext-install mysqli json

# Enable mod_rewrite for .htaccess
RUN a2enmod rewrite

# Copy PHP files
COPY php/ /var/www/html/api/
COPY js/ /var/www/html/js/
COPY css/ /var/www/html/css/
COPY *.html /var/www/html/

# Set working directory
WORKDIR /var/www/html

# Expose port
EXPOSE 80

# Start Apache
CMD ["apache2-foreground"]
