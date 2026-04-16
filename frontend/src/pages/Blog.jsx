import React from 'react';
import '../styles/Blog.css';

function Blog() {
  const blogPosts = [
    {
      id: 1,
      title: 'World Cleanup Day 2025',
      image: '/Images/blog1.png',
      description: 'Join millions of people worldwide in the largest civic action program. World Cleanup Day is an annual global social action program that unites people to clean up the planet. The next World Cleanup Day is scheduled for September 20, 2025.',
      date: 'September 20, 2025',
      category: 'Global Initiative',
      link: 'https://www.worldcleanupday.org/',
      icon: 'fa-globe'
    },
    {
      id: 2,
      title: 'Swachh Bharat Mission',
      image: '/Images/SMC Logo.jpeg',
      description: 'Under the Swachh Bharat Mission, all villages, districts, states, and Union Territories across India have declared themselves open defecation-free. This mission represents one of the largest cleanliness drives in the world.',
      date: 'October 2, 2014',
      category: 'National Movement',
      link: 'https://ruraldev.gujarat.gov.in/Index',
      icon: 'fa-flag'
    },
    {
      id: 3,
      title: 'Swachh Bharat Abhiyan Launch',
      image: '/Images/blog3.png',
      description: 'On October 2, 2014, the Swachh Bharat Mission was launched throughout the breadth of the country as a national movement. This initiative aims to achieve a clean India by 2019, marking the 150th birth anniversary of Mahatma Gandhi.',
      date: 'October 2, 2014',
      category: 'National Initiative',
      link: 'https://www.pmindia.gov.in/en/major_initiatives/swachh-bharat-abhiyan/',
      icon: 'fa-hand-sparkles'
    }
  ];

  return (
    <div className="blog-page">
      {/* Hero Section */}
      <div className="blog-hero-section">
        <div className="blog-hero-content">
          <h1 className="blog-hero-title">
            <i className="fas fa-newspaper"></i>
            CleanCity Blog
          </h1>
          <p className="blog-hero-subtitle">
            Stay informed about global and national cleanliness initiatives, environmental awareness, and community-driven efforts to create a cleaner world.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="blog-main-container">
        <div className="blog-intro-section">
          <h2>Featured Initiatives</h2>
          <p>Discover the major cleanliness movements and initiatives that are making a difference around the world and in our communities.</p>
        </div>

        <div className="blog-posts-grid">
          {blogPosts.map((post, index) => (
            <article key={post.id} className="blog-post-card" style={{ animationDelay: `${index * 0.15}s` }}>
              <div className="blog-post-image-container">
                <img src={post.image} alt={post.title} className="blog-post-image" />
                <div className="blog-post-image-overlay">
                  <span className="blog-post-category">
                    <i className={`fas ${post.icon}`}></i>
                    {post.category}
                  </span>
                </div>
              </div>
              
              <div className="blog-post-body">
                <div className="blog-post-meta-info">
                  <span className="blog-post-date">
                    <i className="far fa-calendar"></i>
                    {post.date}
                  </span>
                </div>
                
                <h3 className="blog-post-heading">{post.title}</h3>
                <p className="blog-post-text">{post.description}</p>
                
                <a 
                  href={post.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="blog-post-read-more"
                >
                  Read More
                  <i className="fas fa-arrow-right"></i>
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Additional Info Section */}
        <div className="blog-features-section">
          <div className="blog-feature-box">
            <div className="blog-feature-icon-wrapper">
              <i className="fas fa-lightbulb"></i>
            </div>
            <h3>Why Cleanliness Matters</h3>
            <p>Clean cities lead to healthier communities, better quality of life, and a sustainable environment for future generations. Every small action counts in building a cleaner world.</p>
          </div>
          
          <div className="blog-feature-box">
            <div className="blog-feature-icon-wrapper">
              <i className="fas fa-users"></i>
            </div>
            <h3>Community Participation</h3>
            <p>Join hands with millions of citizens worldwide who are committed to making a difference. Your participation in cleanliness initiatives creates a ripple effect of positive change.</p>
          </div>
          
          <div className="blog-feature-box">
            <div className="blog-feature-icon-wrapper">
              <i className="fas fa-leaf"></i>
            </div>
            <h3>Sustainable Future</h3>
            <p>Cleanliness initiatives are not just about today, but about creating a sustainable and healthy environment for generations to come. Every effort contributes to a greener planet.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Blog;
