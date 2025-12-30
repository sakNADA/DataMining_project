// src/pages/Preprocessing.jsx
import { useState } from 'react';
import { Button, Card, Table, Row, Col, Badge, Form } from 'react-bootstrap';
import { FaCog, FaMagic, FaArrowRight, FaChartBar, FaTrash, FaCheck } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function Preprocessing({ darkMode }) {
  const [preprocessingExample, setPreprocessingExample] = useState(null);
  const [customText, setCustomText] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePreprocessExample = async () => {
    const exampleText = "I LOVE this product! It's amazing!!! Check it out: https://example.com #awesome @user123";
    await preprocessText(exampleText);
  };

  const handlePreprocessCustom = async () => {
    if (!customText.trim()) {
      toast.warn('Please enter some text to preprocess');
      return;
    }
    await preprocessText(customText);
  };

  const preprocessText = async (text) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/preprocess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const data = await res.json();
      if (!data.error) {
        setPreprocessingExample(data);
        toast.success('Text preprocessed successfully!');
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error('Error preprocessing text');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const preprocessingSteps = [
    { name: 'Nettoyage', icon: '🧹', description: 'Suppression URLs, mentions, caractères spéciaux' },
    { name: 'Tokenisation', icon: '✂️', description: 'Découpage en mots individuels' },
    { name: 'Stopwords', icon: '🚫', description: 'Suppression des mots vides (the, a, is, etc.)' },
    { name: 'Lemmatisation', icon: '📚', description: 'Réduction à la forme canonique (running → run)' },
    { name: 'TF-IDF', icon: '📊', description: 'Vectorisation pour Machine Learning' }
  ];

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        <FaCog style={{ fontSize: '2rem', color: darkMode ? '#a29bfe' : '#6c5ce7' }} />
        <h2 className={`mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Preprocessing</h2>
      </div>

      <Row className="mb-4">
        <Col md={12}>
          <Card className={darkMode ? 'bg-dark text-white border-secondary' : ''} style={{ 
            background: darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            border: 'none',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <Card.Header className={darkMode ? 'bg-transparent border-secondary' : 'bg-transparent'} style={{ borderBottom: '2px solid rgba(108, 92, 231, 0.3)' }}>
              <div className="d-flex align-items-center gap-2">
                <FaMagic style={{ color: '#6c5ce7' }} />
                <strong>NLP Preprocessing Pipeline</strong>
              </div>
            </Card.Header>
            <Card.Body>
              <p className="mb-4" style={{ fontSize: '1.1rem' }}>
                Le pipeline de prétraitement NLP transforme le texte brut en données structurées pour l'entraînement des modèles de Machine Learning.
              </p>
              
              <Row className="mb-4">
                {preprocessingSteps.map((step, idx) => (
                  <Col md={2.4} key={idx} className="mb-3">
                    <Card className={darkMode ? 'bg-secondary border-secondary' : 'bg-light'} style={{ 
                      height: '100%',
                      transition: 'transform 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <Card.Body className="text-center">
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{step.icon}</div>
                        <strong style={{ fontSize: '0.9rem' }}>{step.name}</strong>
                        <small className="d-block text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                          {step.description}
                        </small>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>

              <Row className="mb-4">
                <Col md={6}>
                  <Card className={darkMode ? 'bg-secondary border-secondary' : 'bg-light'}>
                    <Card.Body>
                      <h6 className="mb-3">
                        <FaMagic className="me-2" style={{ color: '#6c5ce7' }} />
                        Test avec un exemple
                      </h6>
                      <Button 
                        onClick={handlePreprocessExample} 
                        variant="primary" 
                        className="w-100"
                        disabled={loading}
                        style={{ 
                          background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                          border: 'none',
                          boxShadow: '0 2px 4px rgba(108, 92, 231, 0.3)'
                        }}
                      >
                        <FaCog className="me-2" />
                        {loading ? 'Processing...' : 'Show Preprocessing Example'}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className={darkMode ? 'bg-secondary border-secondary' : 'bg-light'}>
                    <Card.Body>
                      <h6 className="mb-3">
                        <FaMagic className="me-2" style={{ color: '#6c5ce7' }} />
                        Test avec votre texte
                      </h6>
                      <Form.Group className="mb-2">
                        <Form.Control
                          as="textarea"
                          rows={2}
                          value={customText}
                          onChange={(e) => setCustomText(e.target.value)}
                          placeholder="Entrez votre texte ici..."
                          className={darkMode ? 'bg-dark text-white border-secondary' : ''}
                        />
                      </Form.Group>
                      <Button 
                        onClick={handlePreprocessCustom} 
                        variant="primary" 
                        className="w-100"
                        disabled={loading || !customText.trim()}
                        style={{ 
                          background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                          border: 'none',
                          boxShadow: '0 2px 4px rgba(108, 92, 231, 0.3)'
                        }}
                      >
                        <FaMagic className="me-2" />
                        {loading ? 'Processing...' : 'Preprocess Custom Text'}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {preprocessingExample && (
                <div style={{ 
                  animation: 'fadeIn 0.5s ease-in',
                  marginTop: '2rem'
                }}>
                  <Card className={darkMode ? 'bg-dark border-secondary' : ''} style={{ 
                    background: darkMode ? 'rgba(26, 26, 46, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
                  }}>
                    <Card.Header className={darkMode ? 'bg-dark border-secondary' : ''}>
                      <div className="d-flex justify-content-between align-items-center">
                        <strong>
                          <FaChartBar className="me-2" style={{ color: '#6c5ce7' }} />
                          Résultats du Preprocessing
                        </strong>
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => setPreprocessingExample(null)}
                          className="text-danger p-0"
                        >
                          <FaTrash />
                        </Button>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        <Col md={6}>
                          <h6 className="mb-3">
                            <span className="badge bg-secondary me-2">Original</span>
                            Texte Original
                          </h6>
                          <div 
                            className="p-3 rounded" 
                            style={{ 
                              minHeight: '120px',
                              background: darkMode ? 'rgba(0,0,0,0.3)' : '#f8f9fa',
                              border: `2px solid ${darkMode ? '#495057' : '#dee2e6'}`,
                              fontFamily: 'monospace',
                              fontSize: '0.9rem',
                              wordBreak: 'break-word',
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {preprocessingExample.original}
                          </div>
                        </Col>
                        <Col md={6}>
                          <h6 className="mb-3">
                            <FaArrowRight className="me-2" style={{ color: '#6c5ce7' }} />
                            <span className="badge bg-success me-2">Processed</span>
                            Texte Préprocessé
                          </h6>
                          <div 
                            className="p-3 rounded" 
                            style={{ 
                              minHeight: '120px',
                              background: darkMode ? 'rgba(16, 185, 129, 0.1)' : '#d1fae5',
                              border: '2px solid #10b981',
                              fontFamily: 'monospace',
                              fontSize: '0.9rem',
                              wordBreak: 'break-word'
                            }}
                          >
                            {preprocessingExample.preprocessed}
                          </div>
                        </Col>
                      </Row>

                      <Row className="mt-4">
                        <Col md={12}>
                          <h6 className="mb-3">
                            <FaChartBar className="me-2" style={{ color: '#6c5ce7' }} />
                            Statistiques du Preprocessing
                          </h6>
                          <Table striped bordered hover variant={darkMode ? 'dark' : ''} className="mb-0">
                            <thead>
                              <tr>
                                <th>Métrique</th>
                                <th>Valeur</th>
                                <th>Impact</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td><strong>Longueur Originale</strong></td>
                                <td>{preprocessingExample.stats.original_length} caractères</td>
                                <td>
                                  <Badge bg="info">{preprocessingExample.stats.original_tokens} tokens</Badge>
                                </td>
                              </tr>
                              <tr>
                                <td><strong>Longueur Préprocessée</strong></td>
                                <td>{preprocessingExample.stats.preprocessed_length} caractères</td>
                                <td>
                                  <Badge bg="success">{preprocessingExample.stats.preprocessed_tokens} tokens</Badge>
                                </td>
                              </tr>
                              <tr>
                                <td><strong>Tokens Supprimés</strong></td>
                                <td>{preprocessingExample.stats.removed_tokens}</td>
                                <td>
                                  <Badge bg="warning">Réduction: {preprocessingExample.stats.reduction_percentage}%</Badge>
                                </td>
                              </tr>
                            </tbody>
                          </Table>
                        </Col>
                      </Row>

                      <div className="mt-4">
                        <h6 className="mb-3">
                          <FaCheck className="me-2" style={{ color: '#10b981' }} />
                          Tokens Finaux
                        </h6>
                        <div 
                          className="p-3 rounded d-flex flex-wrap gap-2" 
                          style={{ 
                            background: darkMode ? 'rgba(0,0,0,0.2)' : '#f8f9fa',
                            minHeight: '60px',
                            border: `1px solid ${darkMode ? '#495057' : '#dee2e6'}`
                          }}
                        >
                          {preprocessingExample.tokens.map((token, idx) => (
                            <Badge 
                              key={idx} 
                              bg="primary" 
                              style={{ 
                                fontSize: '0.85rem',
                                padding: '0.4rem 0.6rem',
                                animation: `fadeIn 0.3s ease-in ${idx * 0.05}s both`
                              }}
                            >
                              {token}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
