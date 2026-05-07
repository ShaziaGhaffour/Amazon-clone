import React, { useContext, useEffect, useReducer } from 'react';
import axios from 'axios';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import { toast } from 'react-toastify';

import { Store } from '../Store';
import LoadingBox from '../components/LoadingBox';
import MessageBox from '../components/MessageBox';
import { getError } from '../utils';

const API_URL = 'http://localhost:5000';

const reducer = (state, action) => {
  switch (action.type) {
    case 'FETCH_REQUEST':
      return { ...state, loading: true };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        loading: false,
        products: action.payload.products,
        page: action.payload.page,
        pages: action.payload.pages,
      };
    case 'FETCH_FAIL':
      return { ...state, loading: false, error: action.payload };

    case 'CREATE_REQUEST':
      return { ...state, loadingCreate: true };
    case 'CREATE_SUCCESS':
      return { ...state, loadingCreate: false, successCreate: true };
    case 'CREATE_RESET':
      return { ...state, successCreate: false };

    case 'DELETE_REQUEST':
      return { ...state, loadingDelete: true };
    case 'DELETE_SUCCESS':
      return { ...state, loadingDelete: false, successDelete: true };
    case 'DELETE_FAIL':
      return { ...state, loadingDelete: false };
    case 'DELETE_RESET':
      return { ...state, successDelete: false };

    default:
      return state;
  }
};

export default function ProductListScreen() {
  const [
    {
      loading,
      error,
      products,
      pages,
      loadingCreate,
      loadingDelete,
      successDelete,
      successCreate,
    },
    dispatch,
  ] = useReducer(reducer, {
    loading: true,
    error: '',
    products: [],
    pages: 1,
  });

  const navigate = useNavigate();
  const { search } = useLocation();
  const page = new URLSearchParams(search).get('page') || 1;

  const { state } = useContext(Store);
  const { userInfo } = state;

  // 🔥 FETCH PRODUCTS
  useEffect(() => {
    const fetchData = async () => {
      dispatch({ type: 'FETCH_REQUEST' });

      try {
        const { data } = await axios.get(
          `${API_URL}/api/products/admin?page=${page}`,
          {
            headers: {
              Authorization: `Bearer ${userInfo?.token}`,
            },
          }
        );

        dispatch({ type: 'FETCH_SUCCESS', payload: data });
      } catch (err) {
        dispatch({ type: 'FETCH_FAIL', payload: getError(err) });
      }
    };

    fetchData();

    if (successDelete) {
      dispatch({ type: 'DELETE_RESET' });
    }

    if (successCreate) {
      dispatch({ type: 'CREATE_RESET' });
    }
  }, [page, userInfo, successDelete, successCreate]);

  // 🔥 CREATE PRODUCT
  const createHandler = async () => {
    if (!window.confirm('Create product?')) return;

    try {
      dispatch({ type: 'CREATE_REQUEST' });

      const { data } = await axios.post(
        `${API_URL}/api/products`,
        {},
        {
          headers: { Authorization: `Bearer ${userInfo.token}` },
        }
      );

      toast.success('Product created');
      dispatch({ type: 'CREATE_SUCCESS' });

      navigate(`/admin/product/${data.product._id}`);
    } catch (err) {
      toast.error(getError(err));
      dispatch({ type: 'CREATE_RESET' });
    }
  };

  // 🔥 DELETE PRODUCT
  const deleteHandler = async (product) => {
    if (!window.confirm('Delete product?')) return;

    try {
      dispatch({ type: 'DELETE_REQUEST' });

      await axios.delete(
        `${API_URL}/api/products/${product._id}`,
        {
          headers: { Authorization: `Bearer ${userInfo.token}` },
        }
      );

      toast.success('Product deleted');
      dispatch({ type: 'DELETE_SUCCESS' });
    } catch (err) {
      toast.error(getError(err));
      dispatch({ type: 'DELETE_FAIL' });
    }
  };

  return (
    <div>
      <Row>
        <Col><h1>Products</h1></Col>
        <Col className="text-end">
          <Button onClick={createHandler}>Create Product</Button>
        </Col>
      </Row>

      {loadingCreate && <LoadingBox />}
      {loadingDelete && <LoadingBox />}

      {loading ? (
        <LoadingBox />
      ) : error ? (
        <MessageBox variant="danger">{error}</MessageBox>
      ) : (
        <>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>NAME</th>
                <th>PRICE</th>
                <th>CATEGORY</th>
                <th>BRAND</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {products?.map((p) => (
                <tr key={p._id}>
                  <td>{p._id}</td>
                  <td>{p.name}</td>
                  <td>{p.price}</td>
                  <td>{p.category}</td>
                  <td>{p.brand}</td>
                  <td>
                    <Button onClick={() => navigate(`/admin/product/${p._id}`)}>
                      Edit
                    </Button>{' '}
                    <Button variant="danger" onClick={() => deleteHandler(p)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div>
            {[...Array(pages).keys()].map((x) => (
              <Link
                key={x + 1}
                className={x + 1 === Number(page) ? 'btn btn-dark' : 'btn'}
                to={`/admin/products?page=${x + 1}`}
              >
                {x + 1}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}