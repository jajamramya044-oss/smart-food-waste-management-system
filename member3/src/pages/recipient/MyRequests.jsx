
import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { cancelRequest } from "../../store/slices/requestSlice";

function MyRequests() {
  const dispatch = useDispatch();

  const requests = useSelector(
    state => state.requests.requests
  );

  const pending = requests.filter(
    request => request.status === "Pending"
  ).length;

  const approved = requests.filter(
    request => request.status === "Approved"
  ).length;

  function handleCancel(id) {
    dispatch(cancelRequest(id));
  }

  return (
    <div className="my-requests">
      <h2>My Food Requests</h2>
      <p>Track and manage your food donation requests.</p>

      <div className="request-summary">
        <div>
          <h3>{requests.length}</h3>
          <p>Total Requests</p>
        </div>

        <div>
          <h3>{pending}</h3>
          <p>Pending</p>
        </div>

        <div>
          <h3>{approved}</h3>
          <p>Approved</p>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Food Item</th>
              <th>Restaurant</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {requests.map(request => (
              <tr key={request.id}>
                <td>#{String(request.id).slice(-5)}</td>
                <td>{request.foodName}</td>
                <td>{request.restaurant}</td>
                <td>{request.quantity}</td>

                <td>
                  <span
                    className={`status ${request.status.toLowerCase()}`}
                  >
                    {request.status}
                  </span>
                </td>

                <td>
                  {request.status === "Pending" && (
                    <button
                      className="small-btn"
                      onClick={() => handleCancel(request.id)}
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {requests.length === 0 && (
              <tr>
                <td colSpan="6" className="no-data">
                  No food requests available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MyRequests;
