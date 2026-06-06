import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('restaurants')
  const [restaurants, setRestaurants] = useState([])
  const [menuItems, setMenuItems] = useState([])
  const [orders, setOrders] = useState([])
  const [complaints, setComplaints] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [complaintStatus, setComplaintStatus] = useState('open')

  // Load data based on active tab
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        switch (activeTab) {
          case 'restaurants':
            const restRes = await adminAPI.listRestaurants()
            setRestaurants(restRes.data)
            break
          case 'menu':
            const menuRes = await adminAPI.getMenu()
            setMenuItems(menuRes.data)
            break
          case 'orders':
            const ordersRes = await adminAPI.getOrders()
            setOrders(ordersRes.data)
            break
          case 'complaints':
            const complaintRes = await adminAPI.getComplaints(complaintStatus)
            setComplaints(complaintRes.data)
            break
          case 'reviews':
            const reviewRes = await adminAPI.getReviews()
            setReviews(reviewRes.data)
            break
        }
      } catch (error) {
        console.error(`Error loading ${activeTab}:`, error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [activeTab, complaintStatus])

  const handleVerifyRestaurant = async (restaurantId, verified) => {
    try {
      await adminAPI.verifyRestaurant(restaurantId, !verified)
      setRestaurants(
        restaurants.map((r) =>
          r.id === restaurantId ? { ...r, verified: !verified } : r
        )
      )
    } catch (error) {
      console.error('Error verifying restaurant:', error)
    }
  }

  const handleResolveComplaint = async (complaintId) => {
    try {
      await adminAPI.updateComplaintStatus(complaintId, 'resolved')
      setComplaints(complaints.filter((c) => c.id !== complaintId))
    } catch (error) {
      console.error('Error resolving complaint:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          {['restaurants', 'menu', 'orders', 'complaints', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium capitalize border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading...</p>
          </div>
        ) : (
          <>
            {/* Restaurants Tab */}
            {activeTab === 'restaurants' && (
              <div className="grid gap-4">
                <h2 className="text-2xl font-bold mb-4">All Restaurants</h2>
                {restaurants.length === 0 ? (
                  <p className="text-gray-600">No restaurants found</p>
                ) : (
                  restaurants.map((restaurant) => (
                    <div
                      key={restaurant.id}
                      className="bg-white rounded-lg shadow p-6 flex justify-between items-center"
                    >
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">
                          {restaurant.name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Owner: {restaurant.owner || 'Unassigned'}
                        </p>
                        <p className="text-sm text-gray-600">
                          Location: {restaurant.lat.toFixed(4)}, {restaurant.lon.toFixed(4)}
                        </p>
                        <span
                          className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                            restaurant.verified
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {restaurant.verified ? 'Verified ✓' : 'Pending Verification'}
                        </span>
                      </div>
                      <button
                        onClick={() =>
                          handleVerifyRestaurant(restaurant.id, restaurant.verified)
                        }
                        className={`ml-4 px-4 py-2 rounded-lg font-medium transition-colors ${
                          restaurant.verified
                            ? 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-green-500 text-white hover:bg-green-600'
                        }`}
                      >
                        {restaurant.verified ? 'Revoke' : 'Verify'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Menu Items Tab */}
            {activeTab === 'menu' && (
              <div>
                <h2 className="text-2xl font-bold mb-4">All Menu Items</h2>
                <div className="mb-6 flex gap-2">
                  <input
                    type="text"
                    placeholder="Filter by restaurant ID..."
                    onChange={(e) => {
                      if (e.target.value) {
                        setSelectedRestaurant(parseInt(e.target.value))
                      }
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                  />
                  <button
                    onClick={() => setSelectedRestaurant(null)}
                    className="btn-secondary"
                  >
                    Clear Filter
                  </button>
                </div>

                {menuItems.length === 0 ? (
                  <p className="text-gray-600">No menu items found</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {menuItems.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-lg shadow p-4"
                      >
                        <h4 className="text-lg font-bold text-gray-900">
                          {item.name}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {item.description}
                        </p>
                        <p className="text-orange-600 font-bold mt-2">
                          ₹{parseFloat(item.price).toFixed(2)}
                        </p>
                        <div className="mt-2 flex gap-2 text-sm">
                          <span className="text-gray-600">
                            Likes: {item.likes_count}
                          </span>
                          <span className="text-gray-600">
                            Popularity: {item.popularity_count}
                          </span>
                        </div>
                        {item.is_special && (
                          <span className="inline-block mt-2 px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
                            Special
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                <h2 className="text-2xl font-bold mb-4">All Orders</h2>
                {orders.length === 0 ? (
                  <p className="text-gray-600">No orders found</p>
                ) : (
                  <div className="grid gap-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white rounded-lg shadow p-4"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-lg font-bold text-gray-900">
                              Order #{order.id}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              User: {order.user_id} | Restaurant: {order.restaurant}
                            </p>
                            <p className="text-sm text-gray-600">
                              Total: ₹{parseFloat(order.total_price).toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-600">
                              Date: {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              order.status === 'delivered'
                                ? 'bg-green-100 text-green-800'
                                : order.status === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Complaints Tab */}
            {activeTab === 'complaints' && (
              <div>
                <h2 className="text-2xl font-bold mb-4">User Complaints</h2>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter by Status
                  </label>
                  <select
                    value={complaintStatus}
                    onChange={(e) => setComplaintStatus(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                {complaints.length === 0 ? (
                  <p className="text-gray-600">
                    No {complaintStatus} complaints found
                  </p>
                ) : (
                  <div className="grid gap-4">
                    {complaints.map((complaint) => (
                      <div
                        key={complaint.id}
                        className="bg-white rounded-lg shadow p-4"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-gray-900">
                              {complaint.title}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {complaint.description}
                            </p>
                            <p className="text-sm text-gray-600 mt-2">
                              User: {complaint.user_id} | Order: {complaint.order || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-600">
                              Created: {new Date(complaint.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          {complaint.status !== 'resolved' && (
                            <button
                              onClick={() => handleResolveComplaint(complaint.id)}
                              className="ml-4 btn-primary whitespace-nowrap"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Customer Reviews</h2>
                {reviews.length === 0 ? (
                  <p className="text-gray-600">No reviews found</p>
                ) : (
                  <div className="grid gap-4">
                    {reviews.map((review) => (
                      <div
                        key={review.id}
                        className="bg-white rounded-lg shadow p-4"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-lg font-bold text-gray-900">
                                {review.menu_item}
                              </h4>
                              <span className="text-yellow-500">
                                {'⭐'.repeat(review.rating)}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              User: {review.user_id} | Portion: {review.portion}
                            </p>
                            {review.comment && (
                              <p className="text-sm text-gray-700 mt-2">
                                {review.comment}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
