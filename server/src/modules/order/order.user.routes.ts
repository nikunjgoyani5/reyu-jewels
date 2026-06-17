import { Router } from "express";
import { OrderController } from "./order.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { getOrderByIdSchema, userOrderListQuerySchema , raiseIssueSchema} from "./order.validation";
import { validate } from "../../middlewares/validation.middleware";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  validate(userOrderListQuerySchema, "query"),
  OrderController.getUserOrders
);

router.get(
  "/:orderId",
  validate(getOrderByIdSchema, "params"),
  OrderController.getUserOrderById
);

router.post(
  "/issues",
  validate(raiseIssueSchema),
  OrderController.raiseIssue
);

export default router;
