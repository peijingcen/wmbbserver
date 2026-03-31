/**
 * Created by Isvara on 2015/3/5.
 */

var mysql_pool = require('./mysql_pool');
var mySqlPool = mysql_pool();

/**
 * execute a query.
 * @param sql:
 *     a sql statement.
 * @param params:
 *     array of param.
 * @param callback:
 *     callback when doen.
 */
exports = module.exports = function(sql, params, callback) {
  if (typeof params === 'function') {
    callback = params;
    params = undefined;
  }

  mySqlPool.getConnection(function (err, connection) {
    if (err) {
      callback(err);
    }
    else {
      connection.query(sql, params, function (err, rows) {
        connection.release();
        if (typeof callback === 'function') {
          callback(err, rows);
        }
      });
    }
  });
};
