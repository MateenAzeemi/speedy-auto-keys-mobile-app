import { API } from "../constants/constants";
import { setAllProductMakes, setProducts } from "../redux/handler/handlerAction";
import { useAppDispatch } from "../redux/hooks";

const dispatch = useAppDispatch();
const fetchProductData = async () => {
    try {
        const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.PRODUCTS}?all=true`);
        const json = await response.json();
        if (json.success) {
            const products = json.data;
            dispatch(setProducts(products))

            const uniqueMakes = [...new Set(json.data.map((item: any) => item.vehicle_make))].sort();
            dispatch(setAllProductMakes(uniqueMakes));

        } else {
            console.error('API error:', json.message);
        }
    } catch (error) {
        console.error('Fetch error:', error);
    }
};

export default fetchProductData;