/**
 * Created by Isvara on 2015/3/5.
 */

var mysql = require('mysql');
var mysqlPool;

exports = module.exports = function() {
	mysqlPool || (mysqlPool = mysql.createPool({
		connectionLimit: 16,
		//host: '47.110.52.131',
		host: '192.168.16.240',//正常在用
		//host: 'localhost',
		database: 'wmbb',
		user: 'wmbb', //正常在用
		//user: 'root',
		password: 'wmbb.wmbb', //正常在用
		//password: 'wmbb.mysql',
		//password: '30840962',
		typeCast: function (field, next) {
			if (field.type == "BIT" && field.length == 1) {
			var bit = field.string();
				return (bit === null) ? null : bit.charCodeAt(0);
			}
			return next();
		}
	}));

	return mysqlPool;
};
