import { Bill } from "src/bill/entities/bill.entity";
import { Category } from "src/category/entities/category.entity";
import { Current } from "src/current/entities/current.entity";
import { Expense } from "src/expense/entities/expense.entity";
import { MenuItem } from "src/menu-item/entities/menu-item.entity";
import { Order } from "src/order/entities/order.entity";
import { Panel } from "src/panel/entities/panel.entity";
import { Review } from "src/review/entities/review.entity";
import { Staff } from "src/staff/entities/staff.entity";
import { SubCategory } from "src/subcategory/entities/subcategory.entity";
import { RestaurantTable } from "src/table/entities/table.entity";

export const partitionedEntities = new Map<any, string>([
    [Category, "category"],
    [SubCategory, "subcategory"],
    [MenuItem, "menu_item"],
    [Staff  , "staff"],
    [RestaurantTable, "restaurant_table"],
    [Order, "order"],
    [Expense, "expense"],
    [Current, "current"],
    [Bill, "bill"],
    [Panel,"panel"],
    [Review, "review"],

]);

