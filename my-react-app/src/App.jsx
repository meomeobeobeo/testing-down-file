import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [fileData, setFileData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Danh sách customer và transport ID
  const customerTransportList = [
    { m_customer_id: 1788, transport_id: 99282 },
    { m_customer_id: 1788, transport_id: 99283 }
  ]

  // Function để gọi API lấy thông tin file
  const fetchFileData = async () => {
    try {
      setLoading(true)
      setError('')
      
      const promises = customerTransportList.map(async ({ m_customer_id, transport_id }) => {
        const url = `/api/backend/order/trans_file_check_api_81_.php?m_customer_id=${m_customer_id}&transport_id=${transport_id}`
        
        console.log('=== CALLING FILE API ===')
        console.log('URL:', url)
        console.log('========================')

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'x-requested-with': 'XMLHttpRequest'
          }
        })

        if (response.ok) {
          const result = await response.json()
          console.log('=== API RESPONSE ===')
          console.log('Data:', result)
          console.log('===================')
          return result
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
      })

      const results = await Promise.all(promises)
      
      // Gộp tất cả data từ các response
      const allData = results.reduce((acc, result) => {
        if (result.success && result.data) {
          return [...acc, ...result.data]
        }
        return acc
      }, [])

      setFileData(allData)
      console.log('=== FINAL FILE DATA ===')
      console.log('Total records:', allData.length)
      console.log('Data:', allData)
      console.log('=====================')

    } catch (err) {
      setError(`Lỗi khi lấy dữ liệu: ${err.message}`)
      console.error('Error fetching file data:', err)
    } finally {
      setLoading(false)
    }
  }

  // Function để download file
  const handleDownloadFile = async (customerId, transportId, filename) => {
    try {
      const params = new URLSearchParams({
        customer_id: customerId,
        transport_id: transportId,
        fname: filename
      })

      const url = `/api/backend/order/trans_rel_file_dl.asp?${params.toString()}`
      
      console.log('=== DOWNLOADING FILE ===')
      console.log('Customer ID:', customerId)
      console.log('Transport ID:', transportId)
      console.log('Filename:', filename)
      console.log('URL:', url)
      console.log('========================')

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'accept': '*/*',
          'x-requested-with': 'XMLHttpRequest'
        }
      })

      if (response.ok) {
        const blob = await response.blob()
        const downloadUrl = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(downloadUrl)
        
        console.log('Download thành công:', filename)
      } else {
        console.error('Download thất bại:', response.status, response.statusText)
        alert(`Lỗi download: ${response.status} ${response.statusText}`)
      }
    } catch (err) {
      console.error('Lỗi download:', err)
      alert(`Lỗi download: ${err.message}`)
    }
  }

  // Function để delete file
  const handleDeleteFile = async (customerId, transportId, filename) => {
    if (!confirm(`Bạn có chắc muốn xóa file "${filename}"?`)) {
      return
    }

    try {
      const body = new URLSearchParams({
        customer_id: customerId,
        transport_id: transportId,
        fname: filename
      }).toString()

      console.log('=== DELETING FILE ===')
      console.log('Customer ID:', customerId)
      console.log('Transport ID:', transportId)
      console.log('Filename:', filename)
      console.log('=====================')

      const response = await fetch('/api/backend/order/trans_rel_file_del.asp', {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'x-requested-with': 'XMLHttpRequest'
        },
        body: body
      })

      if (response.ok) {
        const result = await response.text()
        console.log('Delete thành công:', result)
        alert(`Xóa file thành công: ${filename}`)
        // Refresh data sau khi xóa
        fetchFileData()
      } else {
        console.error('Delete thất bại:', response.status, response.statusText)
        alert(`Lỗi xóa file: ${response.status} ${response.statusText}`)
      }
    } catch (err) {
      console.error('Lỗi delete:', err)
      alert(`Lỗi xóa file: ${err.message}`)
    }
  }

  // Load data khi component mount
  useEffect(() => {
    fetchFileData()
  }, [])

  return (
    <>
      <div className="app-container">
        <h1>📁 File Manager</h1>
        
        {/* Header Actions */}
        <div className="card">
          <button 
            onClick={fetchFileData}
            disabled={loading}
            style={{
              backgroundColor: '#646cff',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '16px'
            }}
          >
            {loading ? '🔄 Đang tải...' : '🔄 Làm mới danh sách'}
          </button>
          
          {error && (
            <div style={{
              marginTop: '10px',
              padding: '10px',
              backgroundColor: '#f8d7da',
              border: '1px solid #f5c6cb',
              borderRadius: '4px',
              color: '#721c24'
            }}>
              {error}
            </div>
          )}
        </div>

        {/* File List */}
        {fileData.length > 0 && (
          <div className="file-list">
            {fileData.map((item, index) => (
              <div key={index} className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ 
                  color: '#646cff', 
                  borderBottom: '2px solid #646cff', 
                  paddingBottom: '10px' 
                }}>
                  👤 Customer: {item.customer_id} | 🚚 Transport: {item.transport_id}
                </h3>
                
                {item.fileList && item.fileList.length > 0 ? (
                  <div className="files">
                    {item.fileList.map((file, fileIndex) => (
                      <div 
                        key={fileIndex} 
                        className="file-item"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px',
                          margin: '5px 0',
                          backgroundColor: '#f8f9fa',
                          borderRadius: '6px',
                          border: '1px solid #e9ecef'
                        }}
                      >
                        <span style={{ 
                          flex: 1, 
                          fontWeight: '500',
                          color: '#495057'
                        }}>
                          📄 {file.filename}
                        </span>
                        
                        <div className="file-actions">
                          <button
                            onClick={() => handleDownloadFile(item.customer_id, item.transport_id, file.filename)}
                            style={{
                              backgroundColor: '#28a745',
                              color: 'white',
                              border: 'none',
                              padding: '5px 10px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '14px',
                              marginRight: '5px'
                            }}
                          >
                            📥 Tải
                          </button>
                          
                          <button
                            onClick={() => handleDeleteFile(item.customer_id, item.transport_id, file.filename)}
                            style={{
                              backgroundColor: '#dc3545',
                              color: 'white',
                              border: 'none',
                              padding: '5px 10px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '14px'
                            }}
                          >
                            🗑️ Xóa
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ 
                    color: '#6c757d', 
                    fontStyle: 'italic',
                    textAlign: 'center',
                    padding: '20px'
                  }}>
                    📭 Không có file nào
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && fileData.length === 0 && !error && (
          <div className="card">
            <p style={{ 
              textAlign: 'center', 
              color: '#6c757d',
              fontSize: '18px',
              padding: '40px'
            }}>
              📂 Chưa có dữ liệu file. Click "Làm mới danh sách" để tải dữ liệu.
            </p>
          </div>
        )}
      </div>
    </>
  )
}

export default App
