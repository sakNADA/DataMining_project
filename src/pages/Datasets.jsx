// src/pages/Datasets.jsx
import { useState, useEffect } from 'react';
import { Button, Card, Form, Row, Col, Badge } from 'react-bootstrap';
import { FaDatabase, FaUpload, FaCheckCircle, FaTrash, FaFileUpload, FaReddit } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function Datasets({ darkMode }) {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [subreddit, setSubreddit] = useState('');
  const [redditLimit, setRedditLimit] = useState(100);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDatasets();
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

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:5000/dataset/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success(`Dataset uploaded: ${data.size} records`);
        fetchDatasets();
      }
    } catch (error) {
      toast.error('Error uploading dataset');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadReddit = async () => {
    if (!subreddit) {
      toast.warn('Please enter a subreddit name');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/dataset/load-reddit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subreddit, limit: redditLimit })
      });

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success(`Reddit dataset loaded: ${data.size} records`);
        fetchDatasets();
        setSubreddit('');
      }
    } catch (error) {
      toast.error('Error loading Reddit dataset');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDataset = async (datasetId, e) => {
    e.stopPropagation();
    
    if (!window.confirm('Are you sure you want to delete this dataset? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/dataset/${datasetId}`, {
        method: 'DELETE'
      });

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        toast.success('Dataset deleted successfully');
        fetchDatasets();
        if (selectedDataset === datasetId) {
          setSelectedDataset(null);
        }
      }
    } catch (error) {
      toast.error('Error deleting dataset');
      console.error(error);
    }
  };

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-4">
        <FaDatabase style={{ fontSize: '2rem', color: darkMode ? '#a29bfe' : '#6c5ce7' }} />
        <h2 className={`mb-0 ${darkMode ? 'text-white' : 'text-dark'}`}>Datasets</h2>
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
                <FaFileUpload style={{ color: '#6c5ce7' }} />
                <strong>Upload Dataset (CSV)</strong>
              </div>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Upload Sentiment140 or custom CSV file</Form.Label>
                <Form.Control
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={loading}
                  className={darkMode ? 'bg-dark text-white border-secondary' : ''}
                  style={{ 
                    cursor: loading ? 'not-allowed' : 'pointer',
                    padding: '0.5rem'
                  }}
                />
                <Form.Text className="text-muted mt-2 d-block">
                  Format: CSV with 'text' and 'sentiment' columns, or Sentiment140 format
                </Form.Text>
              </Form.Group>
            </Card.Body>
          </Card>

          <Card 
            className={darkMode ? 'bg-dark text-white border-secondary' : ''} 
            style={{ 
              background: darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              border: 'none',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
          >
            <Card.Header className={darkMode ? 'bg-transparent border-secondary' : 'bg-transparent'} style={{ borderBottom: '2px solid rgba(108, 92, 231, 0.3)' }}>
              <div className="d-flex align-items-center gap-2">
                <FaReddit style={{ color: '#ff4500' }} />
                <strong>Load from Reddit</strong>
              </div>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Subreddit Name</Form.Label>
                <Form.Control
                  type="text"
                  value={subreddit}
                  onChange={(e) => setSubreddit(e.target.value)}
                  placeholder="e.g., gaming, programming, news"
                  disabled={loading}
                  className={darkMode ? 'bg-dark text-white border-secondary' : ''}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Number of Posts (max 1000)</Form.Label>
                <Form.Control
                  type="number"
                  value={redditLimit}
                  onChange={(e) => setRedditLimit(parseInt(e.target.value))}
                  min={10}
                  max={1000}
                  disabled={loading}
                  className={darkMode ? 'bg-dark text-white border-secondary' : ''}
                />
              </Form.Group>
              <Button 
                onClick={handleLoadReddit} 
                variant="primary" 
                disabled={loading || !subreddit}
                className="w-100"
                style={{ 
                  background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                  border: 'none',
                  boxShadow: '0 2px 4px rgba(108, 92, 231, 0.3)'
                }}
              >
                <FaUpload className="me-2" />
                {loading ? 'Loading...' : 'Load Reddit Dataset'}
              </Button>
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
                <FaDatabase style={{ color: '#6c5ce7' }} />
                <strong>Available Datasets ({datasets.length})</strong>
              </div>
            </Card.Header>
            <Card.Body style={{ maxHeight: '600px', overflowY: 'auto' }}>
              {datasets.length === 0 ? (
                <div className="text-center py-5">
                  <FaDatabase style={{ fontSize: '3rem', color: darkMode ? '#495057' : '#dee2e6', marginBottom: '1rem' }} />
                  <p className="text-muted mb-0">No datasets uploaded yet</p>
                  <small className="text-muted">Upload a CSV file or load from Reddit to get started</small>
                </div>
              ) : (
                <div>
                  {datasets.map((dataset) => (
                    <Card
                      key={dataset._id}
                      className={`mb-3 ${selectedDataset === dataset._id ? 'border-primary border-2' : ''} ${darkMode ? 'bg-secondary' : 'bg-light'}`}
                      style={{ 
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        border: selectedDataset === dataset._id ? '2px solid #6c5ce7' : '1px solid transparent'
                      }}
                      onClick={() => setSelectedDataset(dataset._id)}
                      onMouseEnter={(e) => {
                        if (selectedDataset !== dataset._id) {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedDataset !== dataset._id) {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }
                      }}
                    >
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start">
                          <div className="flex-grow-1">
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <strong>{dataset.name || 'Unnamed Dataset'}</strong>
                              {selectedDataset === dataset._id && (
                                <FaCheckCircle style={{ color: '#10b981', fontSize: '1.2rem' }} />
                              )}
                            </div>
                            <div className="mb-2">
                              <Badge bg="info" className="me-2">
                                {dataset.size} records
                              </Badge>
                              {dataset.uploaded_at && (
                                <small className="text-muted">
                                  {new Date(dataset.uploaded_at).toLocaleDateString()}
                                </small>
                              )}
                            </div>
                            {dataset.sentiment_distribution && (
                              <div className="mt-2">
                                {Object.entries(dataset.sentiment_distribution).map(([sentiment, count]) => (
                                  <Badge 
                                    key={sentiment} 
                                    bg={
                                      sentiment === 'positive' ? 'success' :
                                      sentiment === 'negative' ? 'danger' : 'secondary'
                                    }
                                    className="me-2"
                                  >
                                    {sentiment}: {count}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={(e) => handleDeleteDataset(dataset._id, e)}
                            className="d-flex align-items-center"
                            style={{ minWidth: '40px' }}
                          >
                            <FaTrash />
                          </Button>
                        </div>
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
