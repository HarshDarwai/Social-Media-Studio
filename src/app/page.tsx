'use client';

import React, { useState, useRef } from 'react';
import styles from './page.module.css';
import { PenTool, LayoutTemplate, Layers, Smartphone, Square, Image as ImageIcon, Download, Settings2, X, RefreshCw } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

// Types
type Format = 'post' | 'story' | 'carousel';
type Slide = {
  id: string;
  text: string;
  bgColor: string;
  bgImageUrl?: string;
};

// Brand Colors
const brandColors = [
  '#FFC000', // Cuemath Yellow
  '#111111', // Dark
  '#FFFFFF', // White
  '#E64A19', // Accent Orange
  '#1E88E5', // Accent Blue
];

export default function SocialMediaStudio() {
  const [prompt, setPrompt] = useState('Carousel for parents about why kids forget what they learn — explain the forgetting curve — end with how spaced repetition fixes it');
  const [format, setFormat] = useState<Format>('carousel');
  const [isGenerating, setIsGenerating] = useState(false);
  const [slides, setSlides] = useState<Slide[]>([]);
  
  // Editing state
  const [editingSlide, setEditingSlide] = useState<Slide | null>(null);
  const [editingIndex, setEditingIndex] = useState<number>(-1);

  const canvasRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    // Simulate API call to LLM
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, format }),
      });
      const data = await response.json();
      
      if (data.slides) {
        setSlides(data.slides);
      } else {
        console.error('API Error:', data.error);
        alert(`Generation failed: ${data.error}`);
      }
    } catch (e) {
      console.error(e);
      alert('Generation failed due to a network error. Please try again.');
    }
    setIsGenerating(false);
  };

  const handleExport = async () => {
    if (!canvasRef.current || slides.length === 0) return;
    
    // We will export each slide container inside the creative wrapper
    const slideElements = canvasRef.current.querySelectorAll(`.${styles.slideContainer}`);
    
    for (let i = 0; i < slideElements.length; i++) {
      const el = slideElements[i] as HTMLElement;
      try {
        const dataUrl = await htmlToImage.toPng(el, { quality: 1, pixelRatio: 2 });
        const link = document.createElement('a');
        link.download = `creative-${format}-${i + 1}.png`;
        link.href = dataUrl;
        link.click();
        
        // Small delay between downloads
        await new Promise(r => setTimeout(r, 500));
      } catch (err) {
        console.error('Failed to export', err);
      }
    }
  };

  const openEditor = (slide: Slide, index: number) => {
    setEditingSlide({ ...slide });
    setEditingIndex(index);
  };

  const saveEdit = () => {
    if (!editingSlide) return;
    const newSlides = [...slides];
    newSlides[editingIndex] = editingSlide;
    setSlides(newSlides);
    setEditingSlide(null);
    setEditingIndex(-1);
  };

  const regenerateImage = async (index: number) => {
    // Simulate regenerating an image for a specific slide
    const slideToUpdate = { ...slides[index] };
    slideToUpdate.bgImageUrl = `https://picsum.photos/seed/${Math.random()}/800/800`;
    
    const newSlides = [...slides];
    newSlides[index] = slideToUpdate;
    setSlides(newSlides);
  };

  return (
    <div className={styles.container}>
      {/* Sidebar Input Area */}
      <aside className={styles.sidebar}>
        <div className={styles.header}>
          <PenTool className={styles.logoIcon} size={28} />
          <h1 className={styles.title}>Social Studio</h1>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Format</label>
          <div className={styles.formatGrid}>
            <button 
              className={`${styles.formatBtn} ${format === 'post' ? styles.active : ''}`}
              onClick={() => setFormat('post')}
            >
              <Square size={20} />
              <span>Post 1:1</span>
            </button>
            <button 
              className={`${styles.formatBtn} ${format === 'story' ? styles.active : ''}`}
              onClick={() => setFormat('story')}
            >
              <Smartphone size={20} />
              <span>Story 9:16</span>
            </button>
            <button 
              className={`${styles.formatBtn} ${format === 'carousel' ? styles.active : ''}`}
              onClick={() => setFormat('carousel')}
            >
              <Layers size={20} />
              <span>Carousel</span>
            </button>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>What's the idea?</label>
          <textarea 
            className={styles.textarea}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your rough idea here..."
          />
        </div>

        <button 
          className={styles.generateBtn}
          onClick={handleGenerate}
          disabled={isGenerating || !prompt}
        >
          {isGenerating ? 'Generating...' : 'Generate Creative'}
        </button>
      </aside>

      {/* Main Preview Stage */}
      <main className={styles.mainStage}>
        <header className={styles.stageHeader}>
          <h2 className={styles.stageTitle}>Preview</h2>
          <button 
            className={styles.exportBtn} 
            onClick={handleExport}
            disabled={slides.length === 0}
          >
            <Download size={18} />
            Export Image{slides.length > 1 ? 's' : ''}
          </button>
        </header>

        <div className={styles.canvasArea}>
          {slides.length === 0 ? (
            <div className={styles.emptyState}>
              <LayoutTemplate size={48} className={styles.emptyStateIcon} />
              <h3>Ready to create</h3>
              <p>Enter your idea on the left and click generate to see your design come to life.</p>
            </div>
          ) : (
            <div className={styles.creativeWrapper} ref={canvasRef}>
              {slides.map((slide, index) => (
                <div 
                  key={slide.id} 
                  className={`${styles.slideContainer} ${format === 'story' ? styles.slideFormat_story : styles.slideFormat_post}`}
                  style={{ backgroundColor: slide.bgColor }}
                >
                  {slide.bgImageUrl && (
                    <div 
                      className={styles.slideBackground} 
                      style={{ backgroundImage: `url(${slide.bgImageUrl})` }}
                    />
                  )}
                  {slide.bgImageUrl && <div className={styles.slideBackgroundOverlay} />}
                  
                  <div className={styles.slideContent}>
                    <div 
                      className={styles.slideText}
                      style={{ color: slide.bgColor === '#FFFFFF' ? '#111111' : '#FFFFFF' }}
                    >
                      {slide.text}
                    </div>
                  </div>
                  
                  <div className={styles.slideBrand}>Cuemath</div>
                  {format === 'carousel' && slides.length > 1 && (
                    <div className={styles.slidePageIndicator}>
                      {index + 1} / {slides.length}
                    </div>
                  )}

                  <div className={styles.slideControls}>
                    <button className={styles.controlBtn} title="Regenerate Image" onClick={() => regenerateImage(index)}>
                      <RefreshCw size={14} />
                    </button>
                    <button className={styles.controlBtn} title="Edit Slide" onClick={() => openEditor(slide, index)}>
                      <Settings2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Editor Modal */}
      {editingSlide && (
        <div className={styles.editOverlay}>
          <div className={styles.editModal}>
            <div className={styles.modalHeader}>
              <h3>Edit Slide {editingIndex + 1}</h3>
              <button className={styles.closeBtn} onClick={() => setEditingSlide(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className={styles.formGroup} style={{ marginBottom: '16px' }}>
              <label className={styles.label}>Copy</label>
              <textarea 
                className={styles.textarea}
                value={editingSlide.text}
                onChange={(e) => setEditingSlide({ ...editingSlide, text: e.target.value })}
                style={{ minHeight: '80px' }}
              />
            </div>

            <div className={styles.formGroup} style={{ marginBottom: '24px' }}>
              <label className={styles.label}>Background Color</label>
              <div className={styles.colorPicker}>
                {brandColors.map(color => (
                  <button
                    key={color}
                    className={`${styles.colorSwatch} ${editingSlide.bgColor === color ? styles.selected : ''}`}
                    style={{ backgroundColor: color, border: color === '#FFFFFF' ? '2px solid #ccc' : 'none' }}
                    onClick={() => setEditingSlide({ ...editingSlide, bgColor: color })}
                  />
                ))}
              </div>
            </div>

            <button className={styles.generateBtn} onClick={saveEdit}>
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
