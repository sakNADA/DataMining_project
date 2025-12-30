// src/pages/ModelTraining.jsx
import { useState, useEffect } from 'react';
import { Button, Card, Form, Row, Col, ProgressBar, Badge } from 'react-bootstrap';
import { FaBrain, FaTrash, FaRocket, FaChartLine, FaCheckCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function ModelTraining({ darkMode }) {
  const [datasets, setDatasets] = useState([]);
  const [models, setModels] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [selectedModel, setSelectedModel] = useState('logistic_regression');
  const [training, setTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);

  useEffect(() => {
    fetchDatasets();
    fetchModels();
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await fetch('http://localhost:5000/datasets');
      const data = await res.json();
      setDatasets(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching datasets:', error);
    }
  };

  const fetchModels = async () => {
    try {
      const res = await fetch('http://localhost:5000/models');
      const data = await res.json();
      setModels(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching models:', error);
    }
  };

  const handleTrainModel = async () => {
    if (!selectedDataset) {
      toast.warn('Please select a dataset first');
      return;
    }

    setTraining(true);
    setTrainingProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setTrainingProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      const res = await fetch('http://localhost:5000/model/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataset_id: selectedDataset,
          model_type: selectedModel,
          test_size: 0.2
        })
      });

      clearInterval(progressInterval);
      setTrainingProgress(100);

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success('Model trained successfully!');
        fetchModels();
      }
    } catch (error) {
      toast.error('Error training model');
      console.error(error);
    } finally {
      setTraining(false);
      setTimeout(() => setTrainingProgress(0), 2000);
    }
  };

  const handleDeleteModel = async (modelId) => {
    if (!window.confirm('Are you sure you want to delete this model? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/model/${modelId}`, {
        method: 'DELETE'
      });

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success('Model deleted successfully');
        fetchModels();
      }
    } catch (error) {
      toast.error('Error deleting model');
      console.error(error);
    }
  };

  const modelInfo = {
    logistic_regression: {
      icon: '📊',
      description: 'Rapide et interprétable, excellent pour les grandes datasets',
      color: '#6c5ce7'
    },
    naive_bayes: {
      icon: '🎯',
      description: 'Efficace pour la classification de texte, très rapide',
      color: '#10b981'
    },
    svm: {
      icon: '⚡',
      description: 'Puissant pour les patterns complexes, kernel linéaire',
      color: '#f59e0b'
    }
  };

  const currentModelInfo = modelInfo[selectedModel];

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        <FaBrain style={{ fontSize: '2rem', color: darkMode ? '#a29bfe' : '#6c5ce7' }} />
        <h2 className={`mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Model Training</h2>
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
                <FaRocket style={{ color: '#6c5ce7' }} />
                <strong>Train Model</strong>
              </div>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Select Dataset</Form.Label>
                <Form.Select
                  value={selectedDataset || ''}
                  onChange={(e) => setSelectedDataset(e.target.value)}
                  disabled={training}
                  className={darkMode ? 'bg-dark text-white border-secondary' : ''}
                >
                  <option value="">-- Select Dataset --</option>
                  {datasets.map((ds) => (
                    <option key={ds._id} value={ds._id}>
                      {ds.name || 'Unnamed'} ({ds.size} records)
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Model Type</Form.Label>
                <Form.Select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={training}
                  className={darkMode ? 'bg-dark text-white border-secondary' : ''}
                >
                  <option value="logistic_regression">Logistic Regression</option>
                  <option value="naive_bayes">Naive Bayes</option>
                  <option value="svm">Support Vector Machine (SVM)</option>
                </Form.Select>
                <Card className={`mt-2 ${darkMode ? 'bg-secondary' : 'bg-light'}`} style={{ border: `2px solid ${currentModelInfo.color}20` }}>
                  <Card.Body className="p-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span style={{ fontSize: '1.5rem' }}>{currentModelInfo.icon}</span>
                      <strong>{selectedModel.replace('_', ' ').toUpperCase()}</strong>
                    </div>
                    <small className="text-muted">{currentModelInfo.description}</small>
                  </Card.Body>
                </Card>
              </Form.Group>

              <Button
                onClick={handleTrainModel}
                disabled={!selectedDataset || training}
                variant="primary"
                className="w-100"
                style={{ 
                  background: training ? '#6c757d' : 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                  border: 'none',
                  boxShadow: training ? 'none' : '0 2px 4px rgba(108, 92, 231, 0.3)',
                  height: '50px',
                  fontSize: '1.1rem'
                }}
              >
                <FaBrain className="me-2" />
                {training ? `Training... ${trainingProgress}%` : 'Train Model'}
              </Button>

              {training && (
                <div className="mt-3">
                  <ProgressBar 
                    now={trainingProgress} 
                    label={`${trainingProgress}%`}
                    style={{ height: '25px' }}
                    variant="primary"
                  />
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card 
            className={darkMode ? 'bg-dark text-white border-secondary' : ''} 
            style={{ 
              background: darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              border: 'none',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              height: '100%'
            }}
          >
            <Card.Header className={darkMode ? 'bg-transparent border-secondary' : 'bg-transparent'} style={{ borderBottom: '2px solid rgba(108, 92, 231, 0.3)' }}>
              <div className="d-flex align-items-center gap-2">
                <FaChartLine style={{ color: '#6c5ce7' }} />
                <strong>Trained Models ({models.length})</strong>
              </div>
            </Card.Header>
            <Card.Body style={{ maxHeight: '600px', overflowY: 'auto' }}>
              {models.length === 0 ? (
                <div className="text-center py-5">
                  <FaBrain style={{ fontSize: '3rem', color: darkMode ? '#495057' : '#dee2e6', marginBottom: '1rem' }} />
                  <p className="text-muted mb-0">No models trained yet</p>
                  <small className="text-muted">Train a model using a dataset to get started</small>
                </div>
              ) : (
                <div>
                  {models.map((model) => (
                    <Card 
                      key={model._id} 
                      className={`mb-3 ${darkMode ? 'bg-secondary' : 'bg-light'}`}
                      style={{ 
                        transition: 'all 0.2s',
                        border: '1px solid transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div className="flex-grow-1">
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <Badge bg="primary" style={{ fontSize: '0.9rem', padding: '0.4rem 0.8rem' }}>
                                {model.model_type.replace('_', ' ').toUpperCase()}
                              </Badge>
                            </div>
                            <small className="text-muted d-block mb-1">
                              Trained: {new Date(model.trained_at).toLocaleString()}
                            </small>
                            <div className="d-flex gap-2 flex-wrap">
                              <Badge bg="info">Train: {model.training_size}</Badge>
                              <Badge bg="info">Test: {model.test_size}</Badge>
                            </div>
                          </div>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteModel(model._id)}
                            className="d-flex align-items-center"
                            style={{ minWidth: '40px' }}
                          >
                            <FaTrash />
                          </Button>
                        </div>
                        {model.evaluation && (
                          <div className="mt-3 p-3 rounded" style={{ 
                            background: darkMode ? 'rgba(0,0,0,0.3)' : '#f8f9fa',
                            border: '1px solid rgba(108, 92, 231, 0.2)'
                          }}>
                            <Row className="g-3">
                              <Col xs={6}>
                                <div className="text-center p-2 rounded" style={{ background: darkMode ? 'rgba(16, 185, 129, 0.1)' : '#d1fae5' }}>
                                  <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#10b981' }}>
                                    {(model.evaluation.accuracy * 100).toFixed(1)}%
                                  </div>
                                  <small className="text-muted">Accuracy</small>
                                </div>
                              </Col>
                              <Col xs={6}>
                                <div className="text-center p-2 rounded" style={{ background: darkMode ? 'rgba(108, 92, 231, 0.1)' : '#e9d5ff' }}>
                                  <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#6c5ce7' }}>
                                    {model.evaluation.f1_score.toFixed(3)}
                                  </div>
                                  <small className="text-muted">F1 Score</small>
                                </div>
                              </Col>
                            </Row>
                            <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${darkMode ? '#495057' : '#dee2e6'}` }}>
                              <Row className="text-center">
                                <Col xs={6}>
                                  <div>
                                    <strong>Precision</strong>
                                    <div className="text-primary">{model.evaluation.precision.toFixed(3)}</div>
                                  </div>
                                </Col>
                                <Col xs={6}>
                                  <div>
                                    <strong>Recall</strong>
                                    <div className="text-success">{model.evaluation.recall.toFixed(3)}</div>
                                  </div>
                                </Col>
                              </Row>
                            </div>
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
