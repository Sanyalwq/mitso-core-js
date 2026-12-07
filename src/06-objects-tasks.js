/* ************************************************************************************************
 *                                                                                                *
 * Please read the following tutorial before implementing tasks:                                   *
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer *
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object        *
 *                                                                                                *
 ************************************************************************************************ */

/**
 * Returns the rectangle object with width and height parameters and getArea() method
 *
 * @param {number} width
 * @param {number} height
 * @return {Object}
 *
 * @example
 *    const r = new Rectangle(10,20);
 *    console.log(r.width);       // => 10
 *    console.log(r.height);      // => 20
 *    console.log(r.getArea());   // => 200
 */
function Rectangle(width, height) {
  this.width = width;
  this.height = height;
  this.getArea = () => this.width * this.height;
}

/**
 * Returns the JSON representation of specified object
 *
 * @param {object} obj
 * @return {string}
 *
 * @example
 *    [1,2,3]   =>  '[1,2,3]'
 *    { width: 10, height : 20 } => '{"height":10,"width":20}'
 */
function getJSON(obj) {
  return JSON.stringify(obj);
}

/**
 * Returns the object of specified type from JSON representation
 *
 * @param {Object} proto
 * @param {string} json
 * @return {object}
 *
 * @example
 *    const r = fromJSON(Circle.prototype, '{"radius":10}');
 *
 */
function fromJSON(proto, json) {
  return Object.assign(Object.create(proto), JSON.parse(json));
}

/**
 * Css selectors builder
 *
 * Each complex selector can consists of type, id, class, attribute, pseudo-class
 * and pseudo-element selectors:
 *
 *    element#id.class[attr]:pseudoClass::pseudoElement
 *              \----/\----/\----------/
 *              Can be several occurrences
 *
 * All types of selectors can be combined using the combination ' ','+','~','>' .
 *
 * The task is to design a single class, independent classes or classes hierarchy
 * and implement the functionality to build the css selectors using the provided cssSelectorBuilder.
 * Each selector should have the stringify() method to output the string representation
 * according to css specification.
 *
 * Provided cssSelectorBuilder should be used as facade only to create your own classes,
 * for example the first method of cssSelectorBuilder can be like this:
 *   element: function(value) {
 *       return new MySuperBaseElementSelector(...)...
 *   },
 *
 * The design of class(es) is totally up to you, but try to make it as simple,
 * clear and readable as possible.
 *
 * @example
 *
 *  const builder = cssSelectorBuilder;
 *
 *  builder.id('main').class('container').class('editable').stringify()
 *    => '#main.container.editable'
 *
 *  builder.element('a').attr('href$=".png"').pseudoClass('focus').stringify()
 *    => 'a[href$=".png"]:focus'
 *
 *  builder.combine(
 *      builder.element('div').id('main').class('container').class('draggable'),
 *      '+',
 *      builder.combine(
 *          builder.element('table').id('data'),
 *          '~',
 *           builder.combine(
 *               builder.element('tr').pseudoClass('nth-of-type(even)'),
 *               ' ',
 *               builder.element('td').pseudoClass('nth-of-type(even)')
 *           )
 *      )
 *  ).stringify()
 *    => 'div#main.container.draggable + table#data ~ tr:nth-of-type(even)   td:nth-of-type(even)'
 *
 *  For more examples see unit tests.
 */

const SELECTOR_ORDER = {
  element: 0,
  id: 1,
  class: 2,
  attr: 3,
  pseudoClass: 4,
  pseudoElement: 5,
};

const SELECTOR_PREFIX = {
  element: '',
  id: '#',
  class: '.',
  attr: '[',
  pseudoClass: ':',
  pseudoElement: '::',
};

const COMBINATORS = {
  ' ': '   ',
  '+': ' + ',
  '~': ' ~ ',
  '>': ' > ',
};

const DUPLICATE_PART_ERROR = 'Element, id and pseudo-element should not occur more then one time inside the selector';
const ORDER_ERROR = 'Selector parts should be arranged in the following order: element, id, class, attribute, pseudo-class, pseudo-element';
const UNIQUE_PARTS = ['element', 'id', 'pseudoElement'];

class CssSelector {
  constructor(parts, combined) {
    this.parts = parts || [];
    this.combined = typeof combined === 'string' ? combined : null;
  }

  element(value) {
    return this.add('element', value);
  }

  id(value) {
    return this.add('id', value);
  }

  class(value) {
    return this.add('class', value);
  }

  attr(value) {
    return this.add('attr', value);
  }

  pseudoClass(value) {
    return this.add('pseudoClass', value);
  }

  pseudoElement(value) {
    return this.add('pseudoElement', value);
  }

  add(type, value) {
    if (UNIQUE_PARTS.includes(type) && this.parts.some((part) => part.type === type)) {
      throw new Error(DUPLICATE_PART_ERROR);
    }

    const lastPart = this.parts[this.parts.length - 1];
    const lastOrder = lastPart ? SELECTOR_ORDER[lastPart.type] : -1;

    if (SELECTOR_ORDER[type] < lastOrder) {
      throw new Error(ORDER_ERROR);
    }

    return new CssSelector(this.parts.concat({ type, value }));
  }

  stringify() {
    if (this.combined !== null) {
      return this.combined;
    }

    return this.parts
      .map((part) => `${SELECTOR_PREFIX[part.type]}${part.value}${part.type === 'attr' ? ']' : ''}`)
      .join('');
  }
}

const cssSelectorBuilder = {
  element(value) {
    return new CssSelector().add('element', value);
  },

  id(value) {
    return new CssSelector().add('id', value);
  },

  class(value) {
    return new CssSelector().add('class', value);
  },

  attr(value) {
    return new CssSelector().add('attr', value);
  },

  pseudoClass(value) {
    return new CssSelector().add('pseudoClass', value);
  },

  pseudoElement(value) {
    return new CssSelector().add('pseudoElement', value);
  },

  combine(selector1, combinator, selector2) {
    const combined = `${selector1.stringify()}${COMBINATORS[combinator]}${selector2.stringify()}`;
    return new CssSelector([], combined);
  },
};

module.exports = {
  Rectangle,
  getJSON,
  fromJSON,
  cssSelectorBuilder,
};
