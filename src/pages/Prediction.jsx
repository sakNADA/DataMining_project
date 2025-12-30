// src/pages/Prediction.jsx
import { useState, useEffect } from 'react';
import { Button, Card, Form, Row, Col, Badge, ProgressBar, Alert } from 'react-bootstrap';
import { FaChartLine, FaBrain, FaMagic, FaExclamationTriangle } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function Prediction({ darkMode }) {
  const [models, setModels] = useState([]);
  const [testText, setTestText] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const res = await fetch('http://localhost:5000/models');
      const data = await res.json();
      setModels(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching models:', error);
    }
  };

  const handlePredict = async () => {
    if (!testText.trim()) {
      toast.warn('Please enter text to predict');
      return;
    }

    if (models.length === 0) {
      toast.warn('No trained models available. Please train a model first.');
      return;
    }

    setLoading(true);
    const latestModel = models[0];
    try {
      const res = await fetch(`http://localhost:5000/model/${latestModel._id}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: testText })
      });

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        setPrediction(data);
        toast.success('Prediction completed!');
      }
    } catch (error) {
      toast.error('Error making prediction');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch(sentiment) {
      case 'positive': return '#10b981';
      case 'negative': return '#ef4444';
      case 'neutral': return '#6b7280';
      default: return '#6c5ce7';
    }
  };

  const getSentimentVariant = (sentiment) => {
    switch(sentiment) {
      case 'positive': return 'success';
      case 'negative': return 'danger';
      case 'neutral': return 'secondary';
      default: return 'primary';
    }
  };

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        <FaChartLine style={{ fontSize: '2rem', color: darkMode ? '#a29bfe' : '#6c5ce7' }} />
        <h2 className={`mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Prediction</h2>
      </div>

      <Row>
        <Col md={6}>
          <Card 
            className={darkMode ? 'bg-dark text-white border-secondary' : ''} 
            style={{ 
              background: darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              border: 'none',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              marginBottom: '1.5rem'
            }}
          >
            <Card.Header className={darkMode ? 'bg-transparent border-secondary' : 'bg-transparent'} style={{ borderBottom: '2px solid rgba(108, 92, 231, 0.3)' }}>
              <div className="d-flex align-items-center gap-2">
                <FaMagic style={{ color: '#6c5ce7' }} />
                <strong>Test Model</strong>
              </div>
            </Card.Header>
            <Card.Body>
              {models.length === 0 ? (
                <Alert variant="warning" className="mb-0">
                  <FaExclamationTriangle className="me-2" />
                  No trained models available. Please train a model first in the Model Training section.
                </Alert>
              ) : (
                <>
                  <div className="mb-3 p-3 rounded" style={{ 
                    background: darkMode ? 'rgba(108, 92, 231, 0.1)' : '#e9d5ff',
                    border: '1px solid rgba(108, 92, 231, 0.3)'
                  }}>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <FaBrain style={{ color: '#6c5ce7' }} />
                      <strong>Active Model:</strong>
                    </div>
                    <Badge bg="primary" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                      {models[0].model_type.replace('_', ' ').toUpperCase()}
                    </Badge>
                    {models[0].evaluation && (
                      <div className="mt-2">
                        <small className="text-muted">
                          Accuracy: {(models[0].evaluation.accuracy * 100).toFixed(1)}% | 
                          F1: {models[0].evaluation.f1_score.toFixed(3)}
                        </small>
                      </div>
                    )}
                  </div>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Enter Text to Analyze</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={6}
                      value={testText}
                      onChange={(e) => setTestText(e.target.value)}
                      placeholder="Enter text to predict sentiment..."
                      disabled={loading}
                      className={darkMode ? 'bg-dark text-white border-secondary' : ''}
                      style={{ 
                        fontSize: '1rem',
                        resize: 'vertical'
                      }}
                    />
                    <Form.Text className="text-muted">
                      Enter any text and the model will predict its sentiment (positive, negative, or neutral)
                    </Form.Text>
                  </Form.Group>
                  <Button 
                    onClick={handlePredict} 
                    variant="primary" 
                    className="w-100"
                    disabled={loading || !testText.trim()}
                    style={{ 
                      background: loading ? '#6c757d' : 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                      border: 'none',
                      boxShadow: loading ? 'none' : '0 2px 4px rgba(108, 92, 231, 0.3)',
                      height: '50px',
                      fontSize: '1.1rem'
                    }}
                  >
                    <FaChartLine className="me-2" />
                    {loading ? 'Predicting...' : 'Predict Sentiment'}
                  </Button>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          {prediction ? (
            <Card 
              className={darkMode ? 'bg-dark text-white border-secondary' : ''} 
              style={{ 
                background: darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                border: 'none',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                animation: 'fadeIn 0.5s ease-in'
              }}
            >
              <Card.Header className={darkMode ? 'bg-transparent border-secondary' : 'bg-transparent'} style={{ borderBottom: '2px solid rgba(108, 92, 231, 0.3)' }}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <FaChartLine style={{ color: '#6c5ce7' }} />
                    <strong>Prediction Result</strong>
                  </div>
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setPrediction(null)}
                    className="text-danger p-0"
                  >
                    Clear
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="mb-4 text-center">
                  <div className="mb-2">
                    <strong>Predicted Sentiment:</strong>
                  </div>
                  <Badge
                    bg={getSentimentVariant(prediction.prediction)}
                    style={{ 
                      fontSize: '1.5rem',
                      padding: '0.8rem 2rem',
                      borderRadius: '50px'
                    }}
                  >
                    {prediction.prediction.toUpperCase()}
                  </Badge>
                </div>

                {prediction.preprocessed && (
                  <div className="mb-4">
                    <strong className="mb-2 d-block">Preprocessed Text:</strong>
                    <div 
                      className="p-3 rounded" 
                      style={{ 
                        background: darkMode ? 'rgba(0,0,0,0.3)' : '#f8f9fa',
                        border: '1px solid rgba(108, 92, 231, 0.2)',
                        fontFamily: 'monospace',
                        fontSize: '0.9rem',
                        wordBreak: 'break-word'
                      }}
                    >
                      {prediction.preprocessed}
                    </div>
                  </div>
                )}

                {prediction.probabilities && (
                  <div>
                    <strong className="mb-3 d-block">Confidence Probabilities:</strong>
                    <div>
                      {Object.entries(prediction.probabilities)
                        .sort((a, b) => b[1] - a[1])
                        .map(([sentiment, prob]) => (
                          <div key={sentiment} className="mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <div className="d-flex align-items-center gap-2">
                                <span className="text-capitalize fw-bold">{sentiment}</span>
                                {sentiment === prediction.prediction && (
                                  <Badge bg="success" style={{ fontSize: '0.7rem' }}>Selected</Badge>
                                )}
                              </div>
                              <span style={{ 
                                fontWeight: 'bold',
                                color: getSentimentColor(sentiment),
                                fontSize: '1.1rem'
                              }}>
                                {(prob * 100).toFixed(1)}%
                              </span>
                            </div>
                            <ProgressBar
                              now={prob * 100}
                              variant={getSentimentVariant(sentiment)}
                              style={{ 
                                height: '25px',
                                borderRadius: '10px'
                              }}
                              label={`${(prob * 100).toFixed(1)}%`}
                            />
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          ) : (
            <Card 
              className={darkMode ? 'bg-dark text-white border-secondary' : ''} 
              style={{ 
                background: darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                border: 'none',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '400px'
              }}
            >
              <Card.Body className="text-center">
                <FaChartLine style={{ fontSize: '4rem', color: darkMode ? '#495057' : '#dee2e6', marginBottom: '1rem' }} />
                <p className="text-muted mb-0">Enter text and click "Predict Sentiment" to see results</p>
              </Card.Body>
            </Card>
          )}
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
