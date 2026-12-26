"use client";
import type { ReactNode } from "react";
import type { ProductView } from "@/lib/commerce";

/** 구매 정보 아래로 이어지는 상세페이지. 관리자 상품 수정의 "상세페이지"에서 고치고, 비운 칸은 나오지 않는다. */
export function Story({
  detail,
  order,
}: {
  detail: ProductView["detail"];
  order?: ReactNode;
}) {
  const { scenes, facts, table, notice, ingredients, howto } = detail;
  return (
    <div className="shop-story">
      {scenes.map(({ image, title, text }, index) => (
        <section key={image.url + index} className="sr-scene">
          <img
            src={image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
          />
          <div>
            {title && <h2>{title}</h2>}
            {text && <p>{text}</p>}
          </div>
        </section>
      ))}
      {ingredients.length > 0 && (
        <section className="sr-split">
          <h2>주요 성분</h2>
          <dl className="sr-ingredients">
            {ingredients.map(({ name, text }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {order}
      {howto.length > 0 && (
        <section className="sr-split">
          <h2>사용 방법</h2>
          <ol className="sr-howto">
            {howto.map((text, index) => (
              <li key={index}>{text}</li>
            ))}
          </ol>
        </section>
      )}
      {table.rows.length > 0 && (
        <section className="sr-split">
          <h2>{table.title}</h2>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  {table.columns.map((name, index) => (
                    <th key={index} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map(([name, ...values], row) => (
                  <tr key={row}>
                    <th scope="row">{name}</th>
                    {values.map((value, index) => (
                      <td key={index}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {(facts.length > 0 || notice) && (
        <section className="sr-split">
          <h2>상품 정보</h2>
          <div>
            <dl className="sr-facts">
              {facts.map(({ name, value }, index) => (
                <div key={index}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {notice && <p className="sr-notice">{notice}</p>}
          </div>
        </section>
      )}
    </div>
  );
}
